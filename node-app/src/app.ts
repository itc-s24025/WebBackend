import http from "node:http"
import pug from "pug"
import url from "node:url"
import fs from "node:fs/promises"

const index_template = pug.compileFile('./index.pug') // index.htmlをテンプレートとしてコンパイルする
const style_css = await fs.readFile('./style.css', 'utf8') // style.cssを読み込む

const server = http.createServer(getFromClient) // createServer サーバーを作成する関数

server.listen(3210) // 3210番ポートのサーバーが待機している
console.log('Server start! ✨') // サーバーが起動したことをコンソールに表示

// ====================== ここまでメインプログラム =========================

// ====================== createSever の処理 =========================
async function getFromClient(req: http.IncomingMessage, res: http.ServerResponse) {
    const url_parts = new url.URL(req.url || '', 'http://localhost:3210') // URLをパースする

    switch (url_parts.pathname) { // パス名でルーティングする
        case '/': {
            // index(トップ)ページにアクセスがきたときの処理
            const content = index_template({
                title: 'Index',
                content: 'これはテンプレートを使ったサンプルページです。'
            }) // index.pugを読み込む
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}) // HTTPヘッダーを書き込む
            res.write(content) // HTMLをレスポンスボディに書き込む
            res.end() // レスポンスを終了する
            break
        }

        case '/style.css':
            // スタイルシート(style.css)にアクセスがきたときの処理
            res.writeHead(200, {'Content-Type': 'text/css; charset=utf-8'}) // HTTPヘッダーを書き込む
            res.write(style_css) // CSSをレスポンスボディに書き込む
            res.end() // レスポンスを終了する
            break

        default:
            // 想定していないパスへのアクセスがきたときの処理
            res.writeHead(404, {'Content-Type': 'text/plain'}) // HTTPヘッダーを書き込む
            res.end('no page...') // レスポンスを終了する
            break
        }
    }
