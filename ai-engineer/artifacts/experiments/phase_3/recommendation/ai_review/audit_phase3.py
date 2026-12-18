"""Audit label AI Kopilogi. Python 3.9+, pustaka standar. Tidak pernah menulis ke dataset.
Jupyter lokal: %run ./audit_phase3.py
Untuk memeriksa salinan CSV asli juga, letakkan ketiga CSV sumber di folder yang sama.
"""
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path
from math import log2
from statistics import mean

BASE = Path(__file__).resolve().parent
FEATURES = ["type_fit", "base_fit", "flavor_fit", "preparation_fit", "substitute_fit"]
WEIGHTS = [25, 25, 20, 15, 15]

def read(name):
    with (BASE / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))

def grade(row, minimum=65, cutoffs=(40, 75)):
    used = [(int(row[col]), weight) for col, weight in zip(FEATURES, WEIGHTS) if row[col] != ""]
    if not all(x in (0, 1, 2) for x, _ in used):
        raise ValueError("Nilai dimensi harus kosong, 0, 1 atau 2")
    coverage = sum(w for _, w in used)
    if coverage < minimum:
        return coverage, None, None
    s = 50 * sum(x*w for x, w in used)/coverage
    return coverage, s, int(s >= cutoffs[0]) + int(s >= cutoffs[1])

def dcg(labels):
    return sum(a/log2(i+2) for i,a in enumerate(labels))

def evaluate():
    allrows = read("ai_review_all_results.csv")
    template = read("ai_assisted_relevance_review.csv")
    assert (len(allrows),len(template)) == (320,100)
    refs = [z for z in allrows if z["method"]=="word" and z["top_k"]=="5"]
    for row, ref in zip(template,refs):
        assert all(row[k]==v for k,v in ref.items())
        assert not (row["relevance_label"] or row["reviewer_notes"])
    for name,derived in [("recommendation_results.csv",allrows),("manual_relevance_review.csv",template)]:
        if (BASE/name).exists():
            raw=read(name)
            assert len(raw)==len(derived)
            for x,y in zip(raw,derived):
                for k,v in x.items():
                    assert (float(v)==float(y[k]) if k=="similarity_score" else v==y[k])
            print(name, "cocok")
    if (BASE/"menus_clean.csv").exists():
        cat={x["menu_id"]:x for x in read("menus_clean.csv")}
        assert len(cat)==183
        for t in allrows:
            for p in ("query","recommended"):
                u=cat[t[p+"_menu_id"]]
                assert (u["menu_name"],u["category"],u["branch_id"])==(t[p+"_menu"],t[p+"_category"],t["branch"])
        print("ID, nama, kategori dan cabang cocok dengan katalog.")
        print("Anomali Opieun:",sum(u["category"]=="Opieun" and u["category_group"]=="beverage" for u in cat.values()))
    lists=defaultdict(list)
    pool=defaultdict(dict)
    for x in allrows:
        q,c=x['query_menu_id'],x['recommended_menu_id']
        assert q!=c
        w,s,y=grade(x)
        assert w==int(x["observed_weight_pct"])
        assert (x["ai_score"]=="" if s is None else abs(float(x["ai_score"])-s)<0.0001)
        assert ("" if y is None else str(y))==x["ai_relevance_label"]
        assert pool[q].setdefault(c,y)==y
        lists[q,x['method'],int(x['top_k'])].append((int(x['rank']),c))
    assert len(pool)==20 and len(lists)==80 and sum(map(len,pool.values()))==114
    for (q,j,k),z in lists.items():
        assert [i for i,_ in z]==list(range(1,k+1)) and len(set(c for _,c in z))==k
        assert lists[q,j,5][:3]==lists[q,j,3]
    print("Label template word@5 (kosong = belum cukup bukti)",Counter(t["ai_relevance_label"] or "kosong" for t in template))
    summaries=[]
    for k in (3,5):
        for method in ("word","char"):
            total=Counter()
            prec,strict,norm=[],[],[]
            for q,items in sorted(pool.items()):
                y=[items[c] for _,c in lists[q,method,k]]
                total.update(y)
                both=[items[c] for j in ("char","word") for _,c in lists[q,j,k]]
                if None not in both:
                    prec.append(sum(v>=1 for v in y)/k)
                    strict.append(y.count(2)/k)
                if None not in items.values():
                    ideal=dcg(sorted(items.values(),reverse=True)[:k])
                    if ideal>0:
                        norm.append(dcg(y)/ideal)
            n=sum(total.values())
            summaries.append(dict(method=method,k=k,paired_n=len(prec),precision=round(mean(prec),6),strict=round(mean(strict),6),
                ndcg_n=len(norm),ndcg_pool=round(mean(norm),6),low=(total[1]+total[2])/n,high=1-total[0]/n))
    print(json.dumps(summaries,ensure_ascii=False,indent=2))
    print("Sensitivitas ambang label di word@5")
    for low, high in ((35,70),(40,75),(45,80)):
        print(low,high,Counter(grade(row,65,(low,high))[2] for row in template))
    for j in ("word","char"):
        rows = [r for r in allrows if r["method"]==j and r["top_k"]=="5"]
        slots = defaultdict(list)
        for row in rows:
            slots[row["query_menu_id"]].append(row)
        preview = {q:[v for v in g if v["cross_food_drink"]=="False"][:3] for q,g in slots.items()}
        def known_relevant(rows):
            return sum(v["ai_relevance_label"] in ("1","2") for v in rows)
        count = Counter(v["ai_relevance_label"] or "kosong" for g in preview.values() for v in g)
        fewer = {q:len(g) for q,g in preview.items() if len(g)<3}
        print(j,"simulasi tiga teratas dari lima (tanpa mengambil kandidat baru)",count,"kurang dari 3",fewer)
        changes = {q:(known_relevant(slots[q][:3]),known_relevant(g)) for q,g in preview.items() if known_relevant(g)!=known_relevant(slots[q][:3])}
        print("Kueri dengan perubahan jumlah label 1 atau 2", changes)
    return summaries

if __name__=="__main__":
    summaries=evaluate()
