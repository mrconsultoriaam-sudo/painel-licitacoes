import json, sys, time, urllib.request, datetime
UF = sys.argv[1] if len(sys.argv) > 1 else "AM"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/out/licitacoes.json"
BASE = "https://pncp.gov.br/api/consulta/v1/contratacoes/proposta"
fim = (datetime.date.today() + datetime.timedelta(days=365)).strftime("%Y%m%d")
rows, seen = [], set()
def get(url):
    for t in range(4):
        try:
            with urllib.request.urlopen(url, timeout=90) as r:
                b = r.read()
                return json.loads(b) if b.strip() else {"data": [], "totalPaginas": 0}
        except Exception as e:
            print("retry", url, e, file=sys.stderr); time.sleep(3 * (t + 1))
    return {"data": [], "totalPaginas": 0}
for mod in range(1, 14):
    p = 1
    while True:
        d = get(f"{BASE}?dataFinal={fim}&uf={UF}&codigoModalidadeContratacao={mod}&pagina={p}&tamanhoPagina=50")
        for i in d.get("data", []) or []:
            k = i["numeroControlePNCP"]
            if k in seen: continue
            seen.add(k)
            o, u = i["orgaoEntidade"], i["unidadeOrgao"]
            rows.append({
                "id": k,
                "orgao": o["razaoSocial"].strip(),
                "cnpj": o["cnpj"],
                "esfera": {"F": "Federal", "E": "Estadual", "M": "Municipal", "D": "Distrital"}.get(o.get("esferaId"), "Não informada"),
                "municipio": u.get("municipioNome") or "",
                "uf": u.get("ufSigla") or UF,
                "modalidade": i["modalidadeNome"],
                "situacao": i.get("situacaoCompraNome") or "",
                "objeto": " ".join((i.get("objetoCompra") or "").split()),
                "valor_estimado": i.get("valorTotalEstimado"),
                "abertura_propostas": i.get("dataAberturaProposta"),
                "encerramento_propostas": i.get("dataEncerramentoProposta"),
                "publicacao": (i.get("dataPublicacaoPncp") or "")[:10],
                "plataforma": i.get("usuarioNome") or "",
                "srp": bool(i.get("srp")),
                "link_edital": f"https://pncp.gov.br/app/editais/{o['cnpj']}/{i['anoCompra']}/{i['sequencialCompra']}",
                "link_plataforma": i.get("linkSistemaOrigem") or "",
            })
        if p >= (d.get("totalPaginas") or 0): break
        p += 1
rows.sort(key=lambda r: r["encerramento_propostas"] or "9999")
try:
    RES = json.load(open("/mnt/project-files/licitacoes/resumos.json"))
except Exception:
    RES = {}
for r in rows:
    r["resumo"] = RES.get(r["id"], "")
meta = [{"label": "Fonte", "value": "API de consulta do PNCP, /v1/contratacoes/proposta (licitações com recebimento de propostas aberto)"},
        {"label": "Filtro", "value": f"UF={UF}, todas as modalidades (1 a 13)"},
        {"label": "Gerado em", "value": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")}]
json.dump({"rows": rows, "meta": meta}, open(OUT, "w"), ensure_ascii=False)
print(len(rows))
