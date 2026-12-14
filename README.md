# 甜甜 · Tiantian Namecheck

繁體中文遊戲社群的暱稱檢查工具。從甜甜 Discord 機器人的暱稱規則抽出，可離線使用，無第三方相依套件。只檢查文字格式，無法驗證角色所有權，也不會更改成員暱稱。

## 快速試用

在 Node.js 20 以上版本，於專案目錄執行以下指令。無須安裝套件或提供 Discord 金鑰。

```sh
node --test
node index.js "山河"
node index.js "山、河"
```

最後一個例子會回傳 valid 為 false、suggestion 為「山丶河」。命令列以 0 表示通過，1 表示格式不符。

| 輸入 | 結果 |
| --- | --- |
| 山｜河 | 建議改成「山丨河」 |
| 山、A | 仍有英文字母，不提供不完整的建議 |
| 煙雨山河 | 格式通過，另提示可能含伺服器名稱 |
| '同門'001 | 特例通過，保留前導零 |

## 在其他程式使用

```js
const { checkName, formatTongmen } = require('./index.js');
console.log(checkName('山、河'));
console.log(checkName('山河', []));
console.log(checkName('春風明月', [{canonical: '春風城', aliases: ['春風城', '春風']}]));
console.log(formatTongmen('001'));
```

- checkName 先去除兩端空白，以 Unicode Script=Han 判斷 2～7 個漢字。字數以碼位計算。invalid 列出不重複的異常字元，errors 提供原因。變體選擇符及零寬空白也會被標出。
- serverHints 採子字串比對，可能誤判，僅供提醒。第二個參數傳入空陣列即可關閉。
- 沿用原有兩種規則。檢查既有「'同門'」名稱時接受一位以上半形數字，建立新名稱時 formatTongmen 僅接受 1～20 位數字字串。兩側為半形單引號。
- replyToCheck 可接收已註冊 /checkmyname 的 Discord.js 14 互動物件，呼叫端負責登入、指令註冊及錯誤處理。內建測試使用模擬物件。套件本身不啟動機器人、不讀取聊天紀錄、不保存資料。

## 回報問題

請附上 Node.js 版本、虛構範例、預期結果及實際結果。請勿附上成員個資、真實編號或權杖。
