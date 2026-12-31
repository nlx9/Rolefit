"""Optional offline semantic encoder for the interview module. Run once with network access."""
from pathlib import Path
from urllib.request import urlopen, Request
from shutil import copyfileobj
import json
from hashlib import sha256

EXPECTED = {'tokenizer.json':'b60b6b43406a48bf3638526314f3d232d97058bc93472ff2de930d43686fa441',
            'model_quantized.onnx':'66fc00f5f29afcaff34092e1bdd20008ca3918265a82fb9695a551e510cc4ebc'}

ROOT = Path(__file__).parent / 'interview_model'
REV = '2c4055b12046f11709e9df2c122e59ffbdc2f900'
BASE = 'https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/resolve/' + REV + '/'

def install():
    ROOT.mkdir(exist_ok=True)
    for remote in ['tokenizer.json','onnx/model_quantized.onnx']:
        dest = ROOT / Path(remote).name
        if dest.exists() and sha256(dest.read_bytes()).hexdigest()==EXPECTED[dest.name]:
            continue
        tmp = dest.with_suffix('.part')
        print('Fetching', remote, flush=True)
        with urlopen(Request(BASE + remote,headers={'User-Agent':'Rolefit/2'}), timeout=120) as src, tmp.open('wb') as f:
            copyfileobj(src,f)
        if sha256(tmp.read_bytes()).hexdigest()!=EXPECTED[dest.name]:
            raise ValueError('Unexpected model file')
        if remote.endswith('.json'):
            json.loads(tmp.read_text(encoding='utf8'))
        elif tmp.stat().st_size < 100000000:
            raise ValueError('Incomplete encoder file')
        tmp.replace(dest)
        print(dest.name, dest.stat().st_size, flush=True)

if __name__ == '__main__':
    install()
