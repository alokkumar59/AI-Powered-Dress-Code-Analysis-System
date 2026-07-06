import hashlib
import json


def generate_face_id(face_descriptor):

    face_dict = json.loads(face_descriptor)

    face_vector = [
        face_dict[k]
        for k in sorted(face_dict.keys())
    ]

    face_bytes = json.dumps(
        face_vector
    ).encode()

    digest = hashlib.sha256(
        face_bytes
    ).digest()

    face_number = digest[:8].hex()

    return face_number