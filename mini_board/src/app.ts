import fs from "node:fs/promises";
import http from "node:http";
import pug from "pug";
import path from "node:path";
import qs from "node:querystring";
import { URL } from "node:url";

// pugテンプレートをコンパイルしておく
const pugIndex = pug.compileFile(path.join(import.meta.dirname, "index.pug"));
const pugLogin = pug.compileFile(path.join(import.meta.dirname, "login.pug"));

// メッセージの最大保管数
const MAX_MESSAGE = 10;
// メッセージを保存するファイル名
const DATA_FILENAME = "mydata.txt";

// メッセージデータを読み込んでおく変数
const messageData: Array<{ id: string; msg: string }> = await readFromFile(
    path.join(import.meta.dirname, DATA_FILENAME),
);

// Server オブジェクト作成
const server = http.createServer(getFromClient);

// 接続待ち受け開始
server.listen(3210);
console.log("Server start!");

/* ====↓↓↓↓ここから色々関数の定義↓↓↓↓==== */

// ルーティング関連
async function getFromClient(
    req: http.IncomingMessage,
    res: http.ServerResponse
) {
    const url = URL.parse(req.url || "", "http://localhost:3210");
    switch (url?.pathname) {
        case "/": {
            await responseIndex(req, res);
            break;
        }
        case "/login": {
            await responseLogin(req, res);
            break;
        }
        default:
            res.writeHead(404, { "content-type": "text/plain" });
            res.end("not found page...");
            break;
    }
}

// /login の処理
async function responseLogin(
    _req: http.IncomingMessage, // 未使用 のため変数名の前に _ をつける(引数の数を合わせるため変数を作成)
    res: http.ServerResponse
) {
    const content = pugLogin();
    res.writeHead(200, { "Content-Type": "text/html; charset=UTF-8" });
    res.write(content);
    res.end();
}

// / の処理
async function responseIndex(
    req: http.IncomingMessage,
    res: http.ServerResponse
) {
    // POST ではないアクセス時
    if (req.method !== "POST") {
        // テンプレートをレンダリングして返す
        const content = pugIndex({
            data: messageData,
        });
        res.writeHead(200, { "Content-Type": "text/html; charset=UTF-8" });
        res.write(content);
        res.end();
        return;
    }
    // ここからは POST アクセス時
    const postData = await parseBody(req);
    await addToData(postData.id, postData.msg, DATA_FILENAME);

    // リダイレクトする
    res.writeHead(302, "Found", {
        Location: "/",
    });
    res.end();
}

// リクエストボディをパースする関数
async function parseBody(req: http.IncomingMessage) {
    return new Promise<{ id: string; msg: string }>((resolve, reject) => {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", () => {
            try {
                const parsed = qs.parse(body);
                resolve({ id: String(parsed.id), msg: String(parsed.msg) });
            } catch (e) {
                console.error(e);
                reject(e);
            }
        });
    });
}

// 指定された名前のファイルを読み込んでメッセージデータを取り出す。
async function readFromFile(filename: string) {
    const filepath = path.join(import.meta.dirname, filename);
    let fd: fs.FileHandle | null = null;
    let result: Array<{ id: string; msg: string }> = [];

    try {
        fd = await fs.open(filename, "a+"); // a+ 追記モードで開く(なければ作成)
        result = (await fs.readFile(fd, "utf-8"))
            .split("\n") // 行ごとに分割
            .filter((v) => v.length > 0) // 空行を除去
            .map<{
                id: string;
                msg: string;
            }>((s) => s.length && JSON.parse(s)); // JSONをオブジェクトに変換
    } catch (err) {
        console.error(err);
    } finally {
        await fd?.close(); // fdがnullでなければ close() を実行。ファイルロックしているので必ずcloseする
    }
    return result;
}

// データを更新
async function addToData(id: string, msg: string, filename: string) {
    messageData.unshift({ id, msg }); // unshift 先頭に追加
    if (messageData.length > MAX_MESSAGE) { // 最大数を超えたら
        messageData.pop(); // pop 末尾を削除
    }
    await saveToFile(filename); // ファイルに保存
}

// データを保存
async function saveToFile(filename: string) {
    const filepath = path.join(import.meta.dirname, filename); // path.join OSに合った正しいパス文字列を作ってくれる関数
    const data = messageData.map((m) => JSON.stringify(m)).join("\n"); // 各要素をJSONに変換して改行で連結
    try {
        await fs.writeFile(filepath, data); // ファイルに書き込み
    } catch (e) {
        console.error(e);   // エラーが発生したらコンソールに表示
    }
}