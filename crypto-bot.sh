#!/bin/sh

# سكريبت تشغيل البوت - يوجه للمجلد الصحيح ويشغل npm start
# البوت يدير حلقة الانتظار داخلياً، لا حاجة لحلقة خارجية

run() {
    npm start
}

UNAME=$(command -v uname)
case $("${UNAME}" | tr '[:upper:]' '[:lower:]') in
  linux*)
    ABSPATH=$(readlink -f "$0")
    ABSDIR=$(dirname "$ABSPATH")
    cd "$ABSDIR"; run
    ;;
  darwin*)
    DIR="$(dirname "$(readlink -f "$0")")"
    cd "$DIR"; run
    ;;
esac
