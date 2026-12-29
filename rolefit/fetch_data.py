"""Fetch the exact project dataset from its publisher on Kaggle."""
from hashlib import sha256
from io import BytesIO
from urllib.request import Request, urlopen
from uuid import uuid4
from zipfile import ZipFile

from train import DATA, EXPECTED

DOWNLOAD = "https://www.kaggle.com/api/v1/datasets/download/arnabnath8201/resume-jd"
SOURCE = "https://www.kaggle.com/datasets/arnabnath8201/resume-jd"


def prepare_data():
    if DATA.exists():
        if sha256(DATA.read_bytes()).hexdigest() != EXPECTED:
            raise ValueError(f"Different CSV found at {DATA}. Move it aside and retry.")
        return
    print("Downloading the Resume-JD dataset from Kaggle...", flush=True)
    request = Request(DOWNLOAD, headers={"User-Agent": "Rolefit/1.0"})
    try:
        with urlopen(request, timeout=45) as response:
            with ZipFile(BytesIO(response.read())) as archive:
                data = archive.read(DATA.name)
    except Exception as exc:
        raise SystemExit(f"Download unavailable. Download from {SOURCE} and extract {DATA.name} to {DATA.parent}.") from exc
    if sha256(data).hexdigest() != EXPECTED:
        raise SystemExit("Kaggle returned a different version. The project requires the original v2 CSV.")
    DATA.parent.mkdir(exist_ok=True)
    temporary = DATA.with_name(f".dataset-{uuid4().hex}.tmp")
    try:
        temporary.write_bytes(data)
        temporary.replace(DATA)
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == "__main__":
    prepare_data()
    print("Verified", DATA.name)
