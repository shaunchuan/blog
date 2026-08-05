#!/usr/bin/env pwsh
<#
  一键部署到 GitHub Pages
  用法：
    .\scripts\deploy.ps1                    # 仓库名默认 blog
    .\scripts\deploy.ps1 -RepoName my-blog  # 指定仓库名
  前置条件：已安装 gh 并登录（gh auth login）
#>
param(
  [string]$RepoName = "blog"
)

# 注意：不用 $ErrorActionPreference="Stop"，否则 git/gh 写 stderr 会被当成致命错误
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

# 0. 自动检测本机代理（Clash 类工具常见端口）
#    GitHub 直连不稳定时，会话内启用代理，让 gh 和 git 都能走通
if (-not $env:HTTPS_PROXY) {
  foreach ($proxyPort in 7897, 7890, 10809, 10808, 1080) {
    try {
      $probe = New-Object Net.Sockets.TcpClient
      $async = $probe.BeginConnect("127.0.0.1", $proxyPort, $null, $null)
      if ($async.AsyncWaitHandle.WaitOne(300)) {
        $probe.EndConnect($async)
        $probe.Close()
        $env:HTTPS_PROXY = "http://127.0.0.1:$proxyPort"
        $env:HTTP_PROXY = "http://127.0.0.1:$proxyPort"
        Write-Host "[0/5] 检测到本机代理 127.0.0.1:$proxyPort，本次会话已启用" -ForegroundColor Yellow
        break
      }
      $probe.Close()
    } catch {
      # 端口不可用，继续探测下一个
    }
  }
}

# 1. 检查 gh 登录
gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "[1/5] 未登录 GitHub，请先运行：gh auth login" -ForegroundColor Yellow
  exit 1
}
$login = (gh api user --jq .login).Trim()
Write-Host "[1/5] 已登录：$login" -ForegroundColor Green

# 2. 计算并写入 SITE_URL，重新生成 rss.xml
if ($RepoName -like "*.github.io") {
  $siteUrl = "https://$RepoName"
} else {
  $siteUrl = "https://$login.github.io/$RepoName"
}
$buildFile = Join-Path $root "scripts\build.mjs"
$content = [System.IO.File]::ReadAllText($buildFile)
$content = [regex]::Replace($content, 'const SITE_URL = "[^"]*"', 'const SITE_URL = "' + $siteUrl + '"')
[System.IO.File]::WriteAllText($buildFile, $content, [System.Text.UTF8Encoding]::new($false))
node scripts/build.mjs
Write-Host "[2/5] RSS 地址已更新：$siteUrl" -ForegroundColor Green

# 3. git 提交
if (-not (Test-Path ".git")) {
  git init -b main | Out-Null
}
git add -A
git -c user.name="$login" -c user.email="$login@users.noreply.github.com" commit -m "deploy blog" --allow-empty 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "[3/5] git commit 失败，请检查 git 配置" -ForegroundColor Yellow
  exit 1
}
Write-Host "[3/5] 已提交代码" -ForegroundColor Green

# 4. 创建公开仓库并推送
gh repo view "$login/$RepoName" *> $null
if ($LASTEXITCODE -eq 0) {
  git remote remove origin 2>&1 | Out-Null
  git remote add origin "https://github.com/$login/$RepoName.git"
  Write-Host "[4/5] 仓库已存在，直接推送" -ForegroundColor Green
} else {
  gh repo create $RepoName --public --source . --remote origin --push 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[4/5] 创建仓库失败，请检查网络或重试" -ForegroundColor Yellow
    exit 1
  }
  Write-Host "[4/5] 已创建公开仓库并推送" -ForegroundColor Green
}
git push -u origin main 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "[4/5] 推送失败，请检查网络后重试" -ForegroundColor Yellow
  exit 1
}

# 5. 开启 GitHub Pages
gh api "repos/$login/$RepoName/pages" -X POST -f "source[branch]=main" -f "source[path]=/" --silent 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
  gh api "repos/$login/$RepoName/pages" -X PUT -f "source[branch]=main" -f "source[path]=/" --silent 2>&1 | Out-Null
}
Write-Host "[5/5] 已开启 GitHub Pages" -ForegroundColor Green
Write-Host ""
Write-Host "部署完成，链接：$siteUrl/" -ForegroundColor Cyan
Write-Host "首次部署需要等 1-2 分钟生效。RSS 地址：$siteUrl/rss.xml" -ForegroundColor Cyan
