import base64
import unittest
from unittest.mock import MagicMock
from scripts.nrml_one import compare_message, lab_message, locate_message, medical_message, observations, parse_regions, plain_text, select_passages, select_tests, summarize


class SummaryTests(unittest.TestCase):
    def test_missing_day_and_zero(self):
        row = {"metric": "steps", "unit": "steps", "date": "2026-12-22", "value": 0}
        self.assertIn("Only one day", observations([row])[0])
        self.assertEqual(summarize(None, "Summarize my week", observations([row])), observations([row])[0])
        facts = observations([row, dict(row, date="2026-12-25", value=100)])
        self.assertIn("Average 50 steps across 2 recorded days", facts[0])
        with self.assertRaises(ValueError):
            observations([row, row])
        with self.assertRaises(ValueError):
            observations([dict(row, unit="hours")])

    def test_only_selected_evidence_is_rendered(self):
        engine = MagicMock()
        chat = engine.create_conversation.return_value.__enter__.return_value
        facts = ["Sleep: sample", "Energy: sample"]
        chat.send_message.return_value = "1, 2"
        self.assertEqual(summarize(engine, "How was my sleep?", facts), facts[0])
        for invalid in ("4", "1,0", "Invented statement"):
            chat.send_message.return_value = invalid
            with self.assertRaises(RuntimeError):
                summarize(engine, "Summarize my week", facts)

    def test_page_content_and_limits(self):
        self.assertIn("Glucose", lab_message({"text": "Glucose 97 mg/dL"}))
        for req in ({"image": "not png"}, {"text": "a" * 1201}, {"text": "  "}):
            with self.assertRaises(ValueError):
                lab_message(req)
        png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
        self.assertIsNotNone(lab_message({"image": png}))
        with self.assertRaises(ValueError):
            lab_message({"image": png, "text": "conflict"})
        data = bytearray(base64.b64decode(png))
        data[16:20] = (1281).to_bytes(4, "big")
        with self.assertRaises(ValueError):
            lab_message({"image": base64.b64encode(data).decode()})
        self.assertIsNotNone(medical_message({"image": png}, "Describe this image."))
        with self.assertRaises(ValueError):
            medical_message({"image": png, "text": "conflict"}, "Describe this image.")
        with self.assertRaises(ValueError):
            medical_message({"text": "no image"}, "Describe this image.")
        self.assertIsNotNone(compare_message({"image": png, "prior": png}, "Compare these images."))
        with self.assertRaises(ValueError):
            compare_message({"image": png}, "Compare these images.")
        with self.assertRaises(ValueError):
            compare_message({"image": png, "prior": png, "text": "conflict"}, "Compare these images.")
        self.assertIsNotNone(locate_message({"image": png}))
        wide = bytearray(base64.b64decode(png))
        wide[16:20] = (2).to_bytes(4, "big")
        with self.assertRaises(ValueError):
            locate_message({"image": base64.b64encode(wide).decode()})
        self.assertEqual(parse_regions(
            'Final Answer: ```json[{"box_2d":[120,80,640,470],"label":"Right Lung"},'
            '{"box_2d":[400,420,780,700],"label":"cardiac silhouette"}]```'),
            [{"label": "right lung", "box": [120, 80, 640, 470]},
             {"label": "heart", "box": [400, 420, 780, 700]}])
        self.assertEqual(parse_regions('[{"box_2d":[0.2,0.5,0.7,0.9],"label":"heart"}]'),
                         [{"label": "heart", "box": [200, 500, 700, 900]}])
        with self.assertRaises(RuntimeError):
            parse_regions('[{"box_2d":[10,10,20,20],"label":"tumor"}]')
        self.assertEqual(plain_text("  Image type: chest  ", 40), "Image type: chest")
        with self.assertRaises(RuntimeError):
            plain_text("x" * 41, 40)

    def test_lab_selection_cannot_return_prose_or_unknown_ids(self):
        engine = MagicMock()
        chat = engine.create_conversation.return_value.__enter__.return_value
        names = ["Glucose", "TSH"]
        chat.send_message.return_value = "1, 1"
        self.assertEqual(select_tests(engine, "Blood sugar?", names), [1])
        self.assertEqual(engine.create_conversation.call_args.kwargs["visual_token_budget"], 280)
        for invalid in ("3", "0,1", "a diagnosis"):
            chat.send_message.return_value = invalid
            with self.assertRaises(RuntimeError):
                select_tests(engine, "Blood sugar?", names)


class VoiceTests(unittest.TestCase):
    def test_local_audio_format(self):
        from scripts.nrml_one import voice_wav
        import io
        import wave
        pcm = b"\x00\x10" * 16000
        with wave.open(io.BytesIO(voice_wav(base64.b64encode(pcm).decode()))) as f:
            self.assertEqual((f.getnchannels(), f.getsampwidth(), f.getframerate()), (1, 2, 16000))
            self.assertEqual(f.readframes(16000), pcm)

    def test_rejects_invalid_silent_or_oversized_audio(self):
        from scripts.nrml_one import voice_wav
        for pcm in [b"", bytes(16000), bytes(16001), b"\xff\x01" * 320001]:
            with self.assertRaises(ValueError):
                voice_wav(base64.b64encode(pcm).decode())
        with self.assertRaises(ValueError):
            voice_wav("invalid!")

    def test_scholar_passage_selection_stays_in_range(self):
        engine = MagicMock()
        chat = engine.create_conversation.return_value.__enter__.return_value
        passages = ["Sleep duration sample", "Heat and steps sample"]
        chat.send_message.return_value = "2"
        self.assertEqual(select_passages(engine, "heat and steps", passages), [2])
        chat.send_message.return_value = "0"
        self.assertEqual(select_passages(engine, "unrelated", passages), [])
        chat.send_message.return_value = "3"
        with self.assertRaises(RuntimeError):
            select_passages(engine, "heat", passages)

    def test_atlas_passage_selection_stays_in_range(self):
        engine = MagicMock()
        chat = engine.create_conversation.return_value.__enter__.return_value
        passages = ["Accra heat and steps sample", "Savannah coverage sample"]
        chat.send_message.return_value = "1"
        self.assertEqual(select_passages(engine, "accra heat", passages), [1])
        chat.send_message.return_value = "0"
        self.assertEqual(select_passages(engine, "unrelated", passages), [])
        chat.send_message.return_value = "3"
        with self.assertRaises(RuntimeError):
            select_passages(engine, "heat", passages)

    def test_audio_segment_selection_stays_in_range(self):
        engine = MagicMock()
        chat = engine.create_conversation.return_value.__enter__.return_value
        segments = ["I slept for six hours.", "I walked after breakfast."]
        chat.send_message.return_value = "1"
        self.assertEqual(select_passages(engine, "when was sleep mentioned", segments), [1])
        chat.send_message.return_value = "3"
        with self.assertRaises(RuntimeError):
            select_passages(engine, "sleep", segments)
