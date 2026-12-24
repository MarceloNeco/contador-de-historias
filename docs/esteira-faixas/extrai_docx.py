"""Extrai os parágrafos de um .docx para texto puro (um parágrafo por linha).
Uso: python3 -I extrai_docx.py entrada.docx saida.txt"""
import sys, zipfile, re, html
def paragrafos(caminho):
    xml = zipfile.ZipFile(caminho).read('word/document.xml').decode('utf-8')
    out = []
    for p in re.findall(r'<w:p[ >].*?</w:p>', xml, flags=re.S):
        p = re.sub(r'<w:tab/>', '\t', p)
        p = re.sub(r'<w:br/>', '\n', p)
        t = ''.join(re.findall(r'<w:t(?: [^>]*)?>(.*?)</w:t>|(\t|\n)', p, flags=re.S) and
                    [a or b for a, b in re.findall(r'<w:t(?: [^>]*)?>(.*?)</w:t>|(\t|\n)', p, flags=re.S)])
        out.append(html.unescape(t))
    return out
if __name__ == '__main__':
    ps = paragrafos(sys.argv[1])
    open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(ps))
    print(len(ps), 'parágrafos,', sum(len(p) for p in ps), 'caracteres')
