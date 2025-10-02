import http from "node:http"
import fs from "node:fs"

const server = http.createServer(   // createServer サーバーを作成する関数
    (request, response) => {
        console.log('before readFile') // ファイル読み込み前にコンソールに表示
        fs.readFile('./home.html', 'utf8', (error, data) => {
            response.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'})
            response.write(data)
            response.end()
            console.log('response end') // レスポンス送信後にコンソールに表示
        })
        console.log('after readFile') // ファイル読み込み後にコンソールに表示
    }
)

server.listen(3210) // 3210番ポートのサーバーが待機している
console.log('Server start! ✨') // サーバーが起動したことをコンソールに表示