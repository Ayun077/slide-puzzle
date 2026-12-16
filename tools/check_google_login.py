# 檢查 Google 綁定的後台設定對不對（2026-12-16）：python tools/check_google_login.py
# 建一個暫時的訪客 → 要求接上 Google → 看 Google 收不收我們的導回網址 → 把暫時的訪客刪掉。不會用到任何人的 Google 帳號。
import json, re, urllib.parse, urllib.request, urllib.error, pathlib
cfg = pathlib.Path("scripts/core/online_config.gd").read_text(encoding="utf8")
URL = re.search(r'SUPABASE_URL := "([^"]+)"', cfg).group(1)
KEY = re.search(r'SUPABASE_KEY := "([^"]+)"', cfg).group(1)
CB = "com.blockforest.game://auth-callback"


def call(method, path, body=None, token=None, base=URL):
    h = {"apikey": KEY, "Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    if token:
        h["Authorization"] = "Bearer " + token
    req = urllib.request.Request(base + path, None if body is None else json.dumps(body).encode(), h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read().decode("utf8", "replace"), r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf8", "replace"), path


def say(ok, text):
    print(("[OK] " if ok else "[未完成] ") + text)
    return ok


on = json.loads(call("GET", "/auth/v1/settings")[1])["external"]["google"]
say(on, "Supabase 已打開 Google 登入")
code, text, _ = call("POST", "/auth/v1/signup", {})
token = json.loads(text)["access_token"]
try:
    q = "?provider=google&redirect_to=%s&code_challenge=%s&code_challenge_method=s256&skip_http_redirect=true" % (urllib.parse.quote(CB, safe=""), "A" * 43)
    code, text, _ = call("GET", "/auth/v1/user/identities/authorize" + q, token=token)
    link = json.loads(text).get("url", "") if code == 200 else ""
    say(link != "", "Allow manual linking 已打開" + ("" if link else "（伺服器回 %d：%s）" % (code, text[:160])))
    if link:
        args = urllib.parse.parse_qs(urllib.parse.urlparse(link).query)
        print("     client_id：", args.get("client_id"), " 導回：", args.get("redirect_uri"))
        code, page, final = call("GET", "", base=link)
        bad = re.search(r"redirect_uri_mismatch|invalid_client|deleted_client|access_denied|authError", page + final)
        say(code == 200 and not bad, "Google 接受這組用戶端與導回網址" + ("" if not bad else "（%s）" % bad.group(0)))
    code, text, _ = call("POST", "/rest/v1/rpc/bf_save_get", {}, token)
    say(code == 200 and "found" in text, "雲端存檔讀取函式正常")
    code, text, _ = call("POST", "/rest/v1/rpc/bf_save_put", {"p_data": "x", "p_base_rev": 0}, token)
    say("not linked" in text, "沒綁定的訪客不能上傳存檔")
finally:
    code, text, _ = call("POST", "/rest/v1/rpc/bf_delete_account", {}, token)
    say(code == 200, "暫時的訪客已刪除（刪除函式正常）")
print("Redirect URLs 有沒有加 %s 從外面查不到，要在後台看。" % CB)
