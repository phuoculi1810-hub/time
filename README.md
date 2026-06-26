 - Online 24/7Chạy trên **Railway cloud** - online 24/7!🎯Kiế trúc```
┌─────────────────┐  ┌──────────────────┐│CLI C   │─────────│   Server (Nde)│
│ (Mytí) │WbSoket│   (Railwayapp  │└─────────────────┘         └──────────────────┘pmrun c             pmsartĐiềukhển từ xa         Chạ 24/7`

##✨Tín năng
✅**Server cạy24/7trênRalway**Kông cần áytínhbậtlên
-Countdownscạy liên ục
✅**CLItừ xa**
Kếtnốtớiserver qua WebSocke
-Điềukhển từ má tínhRES API**
- Tíc hợp dễ dàvớiác ứ dụng khácEndpoins:GET/POST/PUT/DELETE

✅**Hỗ rợ địdạlinhạt**
-`30s`,`5m`,`1h`,`1h30`,`130m45s` dễ dàngTạo/ Mỗitimr có IDuy 

## 🚀DeploymenttrênRailway# Bước 1:huẩnbị
git init
git add .gitcmmit -m"Iniialmmi: RailwayC T"
```##Bước2:Dloy trê Ralway

1.Tryập [railway.app](ttps://rlway.app2. Click "New Project" → "Deloy froGHub" hoặc "Depoy from Git"3.Kếtối GitHubaccout4. Chọ reoioy này5. Railway sẽ tự động detect Procfile và deployHoặcs Railway CLI:```bas
npm stall-@railway/li
railwalogi
railwalikrailway up###Bước3:ấyLServerSaukideployxo:
1.Vào Ralwaydashboard
2.Tìmprojectcủabạn3Lấyomi:`http://your-project.railway.app`

## 💻 CSửDụ
###1LocalSetup(Testtrớ)
```ash
#Installdepedenies
npminstall

#Startserver(Terminal1)
npmstart
#Serverchạytạihttp://localhost:3000
#CnnecCLI(Terminal2)
npmruncli2.Prouction on RailwayServerãạyêRailwayttps://your-project.railway.app
```

**ConectCLI ừ mátíh**```bas
SERVER_URL=wss://your-rojec.railway.app npm ru cli
```

Hoặcetenvronmet variable
```bash
exportSERVER_URL=w://your-project.railway.appnm runcl
```

## 📡 APIEndpots
###HealCheck
```bah
GET/healthResponse:```jsn
{
"status":"k",
"imes": 2,
"tmestamp": "2024-01-15T10:3000Z"
}
###GeAllTimers```bas
GET /ai/timers
```

###CreaeTimer
```bah
POST/api/tmers
Contet-Typeapplcaion/json

{ "tle""Boss","illiseconds"800000
}### Pause/RsueTimer
```b
PUT/api/tiers/id/pause
###DeleeTimerbashDELETE/ap/imers/id##🔧Webocket ommands

LgửicommandsquaWebSocket:```json
//Addtimer
{"action""d_timer","title": "","timeStr":1800000}

//Pausetier
{"action":"paue_timer","id":"abc123"}
//Removetimer
{"action""rmove_timer","d":"abc123"}

//Getalltier{"action": "get_timers"} 📁
├── server.js                # Express + WebSocket server
├── cli.js                   # CLI client (kết nối tới server)Odloal CLI (kôgdùgữa) logic&ng
├── Procfile                # Railway cofiurationn
├── .ev.example 📝 Environment Variables

**Local(.env):**
```
PORT=3000
NODE_ENV=development
```

**Railway Dasboard:**
- Tạo varable:`PORT` = `3000` (Railway tự assign)
- Tạo variable: `NODE_ENV` = `prodution`## 🔄 AutoReconnect

CLItự độkết ốilại nếu mất connection:
- Thtối đa 5 lầ
- Delay 2 iâygữa các lầ hử
- Pfe cho ntworkkhông ổn định

## 🐛 Troubleshooting

** không thể kếtnối:**
```ash
# Kiểra serveang chạy (local)
curlhtp://localst:3000/health

# Kiểm ra Railway logsrailway logs f
```

**Server không starttrênRailway:**
```ash
#Xelogs
railwalog --follow

# Kiểm tra envirnmet variables
railwayvariable
```

**WebSocket connectirefsed:**Kểm tra URLserverúng
- Kiể tra port 3000opentrênRailwa
-Tử reseRailwayeploy

##📊Monitoring

**Loca:**```bash
curlhtp://localost:3000/helt
```

**Remote(Railway):**
```bas
crlhttp://your-project.railway.app/health
```

##🎮 Ví  Sử Dụ

###Scnario 1: LocaTeing

Trinl1:```bashnpm start
🚀 Server đang cạy ạihtp://localhost:3000
```

Temal2:
```bas
np run cli# ✅ Kết nối tới server thành công!# họnùy chọ (1-5): 1
# Nậptê sự kiệ:Boss
#Nhập ờigian: 30m
# ✅ Đã  Boss (ID: a1b2c3d4)```

###Scenario 2: Railway Prodction

Railwaysboard:`http://your-projet.railway.app` (tự động cạy)

Localmachine:
```ash
SERVER_URL=wss://your-project.railway.appnprun cli
# ✅ Kết nối tới serer thnh công!
```

Timer sẽ chạy 24/7 trên Railway, ngay cả khi CLI ngắt kết nối!

## ⚙️ Railway Configuratin

File`Proce`:
```
web: node servr.js
```
Railway sẽựđộg:
- Detet Node.jsprojet
- Inall dependencies: `npinsll`
- Runserer: `nodesrvr.js`
- Assign domain tự động Set up SSL(TTPS/WSS)

## 💡 Tps

1. **Lưu URL server** đ dùg lâu dài
2.**Auto-reconnec**tn CLI ất mạnh - không cần lo mất connection
3. **Chck logs** khi có vấn đề: `railway log -f`
4. **Ret API** có thể dùng chomoile pp, Discord bot, etc.

## 📞 Suppot

Nếu có vấn đề:1.Kiể tra logs:`riwylog -f`
2. Check nwork: `pyour-rojec.railway.app`
3.Restartdeloymenên Railwaydasboard
4. Xem ssues trênGiHub