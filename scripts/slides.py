"""Convert an exported teacher deck to local, editable PowerPoint slides."""
import argparse
import base64
import io
import json
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from PIL import Image

def convert(source, target):
    if source.stat().st_size > 12_000_000:
        raise ValueError('Deck exceeds 12 MB')
    record = json.loads(source.read_text(encoding='utf-8'))
    pack = record['data']
    slides = pack['content']
    if (record['version'] != 8 or pack['format'] != 'eth-resource/8' or
            pack['kind'] != 'presentation' or not 1 <= len(slides) <= 105):
        raise ValueError('Expected a V8 teacher deck')
    deck = Presentation()
    deck.slide_width = Inches(13.33)
    def text(page, label, left, top, width, height, size):
        if not isinstance(label, str) or len(label) > 5000:
            raise ValueError('Check slide text')
        box = page.shapes.add_textbox(*map(Inches, (left, top, width, height)))
        frame = box.text_frame
        frame.word_wrap = True
        frame.text = label
        for paragraph in frame.paragraphs:
            paragraph.font.size = Pt(size)
    for slide in slides:
        page = deck.slides.add_slide(deck.slide_layouts[6])
        text(page, slide['title'], .55, .4, 12, 1.7, 26)
        body = slide['body'] + '\n' + '\n'.join(slide['options'])
        picture = slide.get('image')
        text(page, body, .55, 2.1, 7.3 if picture else 12, 4.6, 18)
        if picture:
            data = picture['data']
            prefix = 'data:image/jpeg;base64,'
            if not data.startswith(prefix) or len(data) > 400000:
                raise ValueError('Expected embedded JPEG')
            buf = io.BytesIO(base64.b64decode(data[len(prefix):], validate=True))
            with Image.open(buf) as im:
                if im.format != 'JPEG' or max(im.size) > 800:
                    raise ValueError('Invalid picture')
                ratio = im.width / im.height
                im.verify()
            shape = page.shapes.add_picture(buf, Inches(8.3), Inches(2.1),
                width=Inches(min(4.2, 4.2*ratio)), height=Inches(min(4.2,4.2/ratio)))
            shape._element.nvPicPr.cNvPr.set('descr', picture['alt'])
        page.notes_slide.notes_text_frame.text = slide['notes'] + '\n' + slide['answer']
        text(page, pack['credit'], .55, 6.85, 12.2, .55, 9)
    with target.open('xb') as output:
        deck.save(output)

if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('source', type=Path)
    args.add_argument('target', type=Path)
    paths = args.parse_args()
    convert(paths.source, paths.target)
