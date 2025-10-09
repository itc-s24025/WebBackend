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

const data = {
    msg: 'no message...'
}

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

    async function response_index(req: http.IncomingMessage, res:http.ServerResponse) {
        if (req.method === 'POST') {
            // POSTアクセス時の処理
            const post_data = await parse_body(req) // POSTデータを受け取る
            data.msg = post_data.msg as string // 受け取ったデータを格納

            setCookie("msg", data.msg, res);

            // リダイレクトする
            res.writeHead(302, 'Found', {
                'Location': '/',
            })
            res.end()
        } else {
            write_index(req, res)
        }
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

    function parse_body(req: http.IncomingMessage): Promise<qs.ParsedUrlQuery> {
        return new Promise((resolve, reject) => {
            let body = ''
            req.on('data', (chunk) => {
                body += chunk
            })
            req.on('end', () => {
                resolve(qs.parse(body))
            })
        })
    }

    function write_index(req: http.IncomingMessage, res: http.ServerResponse) {
    const cookie_data = getCookie(req)
        const content = index_template({
            title: 'Index',
            content: '※伝言を表示します',
            data,
            cookie_data
        })
        res.writeHead(200, {'Content-Type': 'text/html; charset=UTF-8'})
        res.write(content)
        res.end()
    }

    function setCookie(key: string, value: string, res:http.ServerResponse) {
    const encoded_cookie = qs.stringify({[key]: value}) // [key] <- 変数をキーにする場合はこのように書く
    res.setHeader('Set-Cookie', [encoded_cookie])
    }

    function getCookie(req: http.IncomingMessage) {
        const cookie_data = req.headers.cookie != undefined
            ? req.headers.cookie : ''
        const data = cookie_data.split(';')
            .map(raw_cookie => qs.parse(raw_cookie.trim()))
            .reduce((acc, cookie) => ({...acc, ...cookie})) // 連想配列に変換
        // [{key: value}, {key2: value2}] -> {key: value, key2: value2}
        return data
    }