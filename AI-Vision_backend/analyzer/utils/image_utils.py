import base64
import io
import time

from PIL import Image


def encode_image(image_file):

    start = time.perf_counter()

    image = Image.open(
        image_file
    ).convert("RGB")

    image.thumbnail((512, 512))

    buffer = io.BytesIO()

    image.save(
        buffer,
        format="JPEG",
        quality=10,
        optimize=True
    )

    print(
        f"[TIME] encode_image: "
        f"{time.perf_counter() - start:.3f}s"
    )

    print(
        f"[INFO] Compressed Size: "
        f"{buffer.tell()} bytes"
    )

    return base64.b64encode(
        buffer.getvalue()
    ).decode("utf-8")