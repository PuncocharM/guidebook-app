#!/usr/bin/env python3

from http.server import SimpleHTTPRequestHandler, HTTPServer
import webbrowser
import pathlib

PORT = 8080
DATABASE_PATH = "../../../../database/"

print("DATABASE_PATH:", DATABASE_PATH)


class HTTPHandlerOne(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path.startswith('/database/'):
            new_path = DATABASE_PATH + path[len('/database/'):]
        else:
            new_path = '/index.html'

        print(f'translating {path} to {new_path}')
        # return SimpleHTTPRequestHandler.translate_path(self, str(new_path))
        return new_path

    def end_headers(self):
        print('sending headers')
        self.send_header('Access-Control-Allow-Origin', '*')
        SimpleHTTPRequestHandler.end_headers(self)


def run():
    server_address = ('', PORT)
    httpd = HTTPServer(server_address, HTTPHandlerOne)

    webbrowser.open_new(f'http://localhost:{PORT}')
    httpd.serve_forever()


if __name__ == "__main__":
    run()
