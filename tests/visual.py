"""Compare the distribution of visible marks. An invisible search layer cannot
hide missing page content from this check. Use rendered HTML as the reference.
"""
from math import sqrt
import pymupdf


def density(page):
    image = page.get_pixmap(matrix=pymupdf.Matrix(.5,.5), colorspace=pymupdf.csGRAY)
    pixels = image.samples
    tiles = [0] * (12 * 16)
    for y in range(image.height):
        tile = (16 * y // image.height) * 12
        for x, gray in enumerate(pixels[y*image.width:(y+1)*image.width]):
            tiles[tile+12*x//image.width] += 255-gray
    return tiles


def similarity(left, right):
    scale = sqrt(sum(n*n for n in left)*sum(n*n for n in right))
    return sum(x*y for x,y in zip(left,right))/scale if scale else 0


def compare_print(browser, html, direct, edition):
    proof = browser.new_page()
    try:
        proof.set_content(html)
        proof.evaluate("async()=>{await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode()))}")
        printed = proof.pdf(prefer_css_page_size=True, print_background=True)
    finally:
        proof.close()
    with pymupdf.open(stream=printed,filetype='pdf') as source, pymupdf.open(stream=direct,filetype='pdf') as output:
        assert len(source)==len(output)>0
        for index, (expected, actual) in enumerate(zip(source,output)):
            assert abs(expected.rect.width-actual.rect.width)<2
            assert abs(expected.rect.height-actual.rect.height)<2
            reference, candidate = density(expected), density(actual)
            score = similarity(reference,candidate)
            ratio = sum(candidate)/max(1,sum(reference))
            # Permit font rasterization and JPEG variation. Reject missing,
            # heavily shifted or blank page images.
            assert score>.88 and .65<ratio<1.45,(edition,index,score,ratio)
            assert similarity(reference,[0]*len(candidate))==0
            assert similarity(reference,candidate[96:]+candidate[:96])<.88
            print(f'{edition} page {index+1} · print versus PDF layout {score:.3f}, ink ratio {ratio:.3f}')
