# SMARTLINK NEXUS AI - 部署指南（GitHub → Netlify，零命令）

## 一、准备工作

### 1. Firebase 控制台配置
去 https://console.firebase.google.com/project/hidsa-a7ca2/ 确认：

**Authentication > Sign-in method：** 启用 Email/Password

**Firestore Database > Create database > Start in production mode**

**Project settings > General > Your apps > Web app：**
记录以下值（已有则可跳过）：
```
API Key:         AIzaSyDmQMWhz4QSggm6zX_cKnAoEKoIUy81PEo
Auth Domain:     hidsa-a7ca2.firebaseapp.com
Project ID:      hidsa-a7ca2
Storage Bucket:  hidsa-a7ca2.firebasestorage.app
Messaging ID:    429162665476
App ID:          1:429162665476:web:df145d291f8f911551c751
Measurement ID:  G-XXXXXXXXXX（若无可留空）
```

**Firestore Security Rules（复制粘贴到 Rules 编辑器）：**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 用户只能访问自己的数据
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
      
      match /links/{linkId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /workspaces/{workspaceId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /analytics/{eventId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /monitoring/{monitorId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /automations/{automationId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /backups/{backupId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /adminLogs/{logId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /securityAlerts/{alertId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /sessions/{sessionId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /api_keys/{keyId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }
    
    // 顶层集合只允许管理员操作（暂不开放）
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 二、部署步骤（3 分钟搞定）

### Step 1：上传到 GitHub

```bash
# 1. 在 GitHub 创建新仓库 smartlink-nexus-ai
# 2. 将本项目所有文件 push 上去
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/smartlink-nexus-ai.git
git branch -M main
git push -u origin main
```

### Step 2：Netlify 自动部署

1. 打开 https://app.netlify.com
2. Click **Add new site > Import an existing project**
3. 选择 **GitHub**，授权后找到你的仓库 `smartlink-nexus-ai`
4. **Build command** 填：`npm run build`
5. **Publish directory** 填：`dist`
6. **Environment variables** 点 "Add variable"，逐一添加（共 7 个）：

| Variable | Value |
|----------|-------|
| `VITE_FIREBASE_API_KEY` | `AIzaSyDmQMWhz4QSggm6zX_cKnAoEKoIUy81PEo` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `hidsa-a7ca2.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `hidsa-a7ca2` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `hidsa-a7ca2.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `429162665476` |
| `VITE_FIREBASE_APP_ID` | `1:429162665476:web:df145d291f8f911551c751` |
| `VITE_FIREBASE_MEASUREMENT_ID` | （留空或填你实际的 Measurement ID） |

> ⚠️ **Gemini API Key 不在这里填！** 详见第三步「应用内设置 API Key」

7. 点 **Deploy site**，等约 30 秒会自动构建完成

### Step 3：应用内设置 Gemini API Key

部署完成后登录系统：

1. 打开你的 Netlify 站点 URL（如 `https://your-site-name.netlify.app`）
2. 点击 **Get Started** 注册账号
3. 登录后进入左侧菜单 **Settings > AI Settings**
4. 展开 **API Keys**，输入你的 Gemini API Key
5. 点 **Save All** 保存

Gemini API Key 获取方式：https://aistudio.google.com/app/apikey

> 🔒 API Key 存储在你个人的 Firestore 文档中，只有你能看到，不会泄露给其他人。

---

## 三、验证清单

部署成功后检查：

- [ ] 打开 `https://your-site.netlify.app` 能看到 Landing Page（深色紫色主题）
- [ ] 点击 Get Started 能跳转到 Register 页面
- [ ] 注册后用邮箱密码能登录成功
- [ ] 登录后看到 Dashboard，有侧边栏导航
- [ ] Settings 页面可以修改个人信息和保存
- [ ] API Keys 可以输入和保存（在 AI Settings 里）

---

## 四、常见问题

### Q: 部署后显示 "Page not found"？
A: 确保 netlify.toml 包含 SPA fallback（已在项目中提供），检查 Netlify Build & Deploy 日志是否有报错。

### Q: 登录后跳转到空白页？
A: 检查浏览器控制台 F12 是否有 CORS 错误。Firebase Auth 域名需要在 Firebase Console > Authentication > Settings > Authorized domains 中添加你的 Netlify 域名。

### Q: 如何自定义站点名称？
A: Netlify Dashboard > Site settings > Change site name

---

## 五、技术架构

- **前端**: React 18 + Vite + Tailwind CSS + Framer Motion + Lucide Icons + Recharts
- **后端**: Firebase Authentication + Cloud Firestore
- **AI**: Google Gemini API（通过应用内 Settings 配置 API Key）
- **部署**: Netlify（自动 CI/CD from GitHub）
- **安全**: Firebase Security Rules 隔离用户数据，SSRF 防护阻断私有 IP

---

**部署完成！🎉**