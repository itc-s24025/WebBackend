import http from "node:http"
import pug from "pug"
import url from "node:url"
import fs from "node:fs/promises"
import qs from "node:querystring"
import * as console from "node:console";

const index_template = pug.compileFile('./index.pug') // index.htmlをテンプレートとしてコンパイルする
const other_template = pug.compileFile('./other.pug') // index.htmlをテンプレートとしてコンパイルする

const server = http.createServer(getFromClient) // createServer サーバーを作成する関数

server.listen(3210) // 3210番ポートのサーバーが待機している
console.log('Server start! ✨') // サーバーが起動したことをコンソールに表示

const data = [
    {id : '1', name : 'Taro', number: '09-999-999'},
    {id : '2', name : 'Hanako', number: '080-888-888'},
    {id : '3', name : 'Sachiko', number: '070-777-777'},
    {id : '4', name : 'Jiro', number: '060-666-666'},
]

// ====================== ここまでメインプログラム =========================

// ====================== createSever の処理 =========================
async function getFromClient(req: http.IncomingMessage, res: http.ServerResponse) {
    const url_parts = new url.URL(req.url || '', 'http://localhost:3210') // URLをパースする

    switch (url_parts.pathname) { // パス名でルーティングする
        case '/':
            await response_index(req, res) // await 処理を一時停止
            break

        case '/other':
            await response_other(req, res) // otherページの表示
            break


        default: {
            // 想定していないパスへのアクセスがきたときの処理
            res.writeHead(404, {'Content-Type': 'text/plain'}) // HTTPヘッダーを書き込む
            res.end('no page...') // レスポンスを終了する
            break
        }
    }
}
    async function response_index(req: http.IncomingMessage,  res:http.ServerResponse) {
    let msg = 'これはIndexページです' // indexページ用のメッセージ
    const content = index_template({
        title: 'Index',
        message: msg,
        data // data : data と同じ意味
    })
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}) // HTTPヘッダーを書き込む
        res.write(content)
        res.end() // レスポンスを終了する
    }
    async function response_other(req: http.IncomingMessage,  res:http.ServerResponse) {
    let msg = 'これはOtherページです' // otherページ用のメッセージ

        if (req.method === 'POST') {
            const post_data = await (new Promise<qs.ParsedUrlQuery>((resolve, reject) => {
                let body = ''
                req.on('data', (chunk) => {
                    body += chunk
                })
                req.on('end', () => {
                    try {
                        resolve(qs.parse(body))
                    } catch (e) {
                        console.error(e)
                        reject(e)
                    }
                })
            }))
            msg += `あなたは「${post_data.msg}」と書きました。`
            const content = other_template({
                title: 'Other',
                content: msg,
            })
            res.writeHead(200, {'Content-Type': 'text/html; charset=UTF-8'})
            res.write(content)
            res.end()
        } else {
            // POST 以外のアクセス
            const content = other_template({
                title: 'Other',
                content: 'ページがありません。',
            })
            res.writeHead(404, {'Content-Type': 'text/html; charset=UTF-8'})
            res.write(content)
            res.end()
        }
    }

