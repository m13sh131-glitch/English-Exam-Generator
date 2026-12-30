import random
from pathlib import Path

QUESTIONS = [
    ("She ___ to school every day.",
     "goes", ["go", "going", "gone"]),
    ("They ___ playing football now.",
     "are", ["is", "am", "be"]),
    ("I ___ my homework yesterday.",
     "finished", ["finish", "finishes", "finishing"]),
    ("He has ___ apple.",
     "an", ["a", "the", "some"]),
    ("We ___ English every Monday.",
     "study", ["studies", "studying", "studied"]),
    ("The opposite of hot is ___.",
     "cold", ["warm", "big", "fast"]),
    ("There ___ five books on the table.",
     "are", ["is", "am", "was"]),
    ("My brother is taller ___ me.",
     "than", ["then", "that", "to"]),
    ("She can ___ very well.",
     "swim", ["swims", "swimming", "swam"]),
    ("The plural of child is ___.",
     "children", ["childs", "childes", "child"]),
    ("He ___ television last night.",
     "watched", ["watch", "watches", "watching"]),
    ("How ___ water do you need?",
     "much", ["many", "long", "often"])
]


def generate_exam(count=12):
    if not 1 <= count <= len(QUESTIONS):
        raise ValueError("Invalid question count")

    questions = random.sample(QUESTIONS, count)
    letters = "ABCD"
    positions = [i % 4 for i in range(count)]
    random.shuffle(positions)

    exam = [
        "ENGLISH LANGUAGE EXAM",
        "Name: ____________________",
        "Choose the correct answer.",
        ""
    ]
    answers = ["ANSWER KEY", ""]

    for i, (question, correct, wrong) in enumerate(questions):
        options = wrong.copy()
        random.shuffle(options)
        position = positions[i]
        options.insert(position, correct)

        exam.append(f"{i + 1}. {question}")

        for letter, option in zip(letters, options):
            exam.append(f"   {letter}. {option}")

        exam.append("")
        answers.append(f"{i + 1}. {letters[position]} - {correct}")

    Path("exam.txt").write_text(
        "\n".join(exam), encoding="utf-8"
    )
    Path("answer_key.txt").write_text(
        "\n".join(answers), encoding="utf-8"
    )

    print("Exam and answer key generated successfully.")


if __name__ == "__main__":
    generate_exam()
