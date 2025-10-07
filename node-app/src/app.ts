import http from "node:http"
import pug from "pug"
const server = http.createServer(getFromClient)// createServer サーバーを作成する関数

server.listen(3210) // 3210番ポートのサーバーが待機している
console.log('Server start! ✨') // サーバーが起動したことをコンソールに表示

// ====================== ここまでメインプログラム =========================

// ====================== createSever の処理 =========================
async function getFromClient(req: http.IncomingMessage, res: http.ServerResponse) {
    const content = pug.renderFile('./index.pug', {
        title: 'Indexページ',
        content: 'これはテンプレートを使ったサンプルページです。'
    }) // home.htmlを読み込む
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}) // HTTPヘッダーを書き込む
    res.write(content) // HTMLをレスポンスボディに書き込む
    res.end() // レスポンスを終了する
}
