# The whole app shell: one full-screen WebView that serves the game from the APK.
.class public Lpk/gaon/yaadein/Main;
.super Landroid/app/Activity;

.field public web:Landroid/webkit/WebView;

.method public constructor <init>()V
    .registers 1
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .registers 7
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V
    invoke-virtual {p0}, Lpk/gaon/yaadein/Main;->getWindow()Landroid/view/Window;
    move-result-object v0
    const/16 v1, 0x80
    invoke-virtual {v0, v1}, Landroid/view/Window;->addFlags(I)V
    const/4 v1, 0x3
    invoke-virtual {p0, v1}, Lpk/gaon/yaadein/Main;->setVolumeControlStream(I)V

    new-instance v0, Landroid/webkit/WebView;
    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
    iput-object v0, p0, Lpk/gaon/yaadein/Main;->web:Landroid/webkit/WebView;
    const v1, -0xe5edf4
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V
    const/4 v1, 0x2
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setOverScrollMode(I)V

    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
    move-result-object v2
    const/4 v3, 0x1
    const/4 v4, 0x0
    invoke-virtual {v2, v3}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
    invoke-virtual {v2, v3}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V
    invoke-virtual {v2, v4}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V
    invoke-virtual {v2, v4}, Landroid/webkit/WebSettings;->setSupportZoom(Z)V
    invoke-virtual {v2, v4}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V
    const/16 v3, 0x64
    invoke-virtual {v2, v3}, Landroid/webkit/WebSettings;->setTextZoom(I)V

    new-instance v2, Lpk/gaon/yaadein/Client;
    invoke-direct {v2, p0}, Lpk/gaon/yaadein/Client;-><init>(Lpk/gaon/yaadein/Main;)V
    invoke-virtual {v0, v2}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V
    invoke-virtual {p0, v0}, Lpk/gaon/yaadein/Main;->setContentView(Landroid/view/View;)V
    invoke-virtual {p0}, Lpk/gaon/yaadein/Main;->full()V
    const-string v2, "https://gaon.local/index.html"
    invoke-virtual {v0, v2}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    return-void
.end method

.method public full()V
    .registers 3
    invoke-virtual {p0}, Lpk/gaon/yaadein/Main;->getWindow()Landroid/view/Window;
    move-result-object v0
    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;
    move-result-object v0
    const/16 v1, 0x1706
    invoke-virtual {v0, v1}, Landroid/view/View;->setSystemUiVisibility(I)V
    return-void
.end method

.method public onWindowFocusChanged(Z)V
    .registers 2
    invoke-super {p0, p1}, Landroid/app/Activity;->onWindowFocusChanged(Z)V
    if-eqz p1, :no
    invoke-virtual {p0}, Lpk/gaon/yaadein/Main;->full()V
    :no
    return-void
.end method

.method public js(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    .registers 4
    iget-object v0, p0, Lpk/gaon/yaadein/Main;->web:Landroid/webkit/WebView;
    if-eqz v0, :no
    invoke-virtual {v0, p1, p2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :no
    return-void
.end method

.method protected onPause()V
    .registers 3
    const-string v0, "window.onPause&&onPause(true)"
    const/4 v1, 0x0
    invoke-virtual {p0, v0, v1}, Lpk/gaon/yaadein/Main;->js(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    iget-object v0, p0, Lpk/gaon/yaadein/Main;->web:Landroid/webkit/WebView;
    if-eqz v0, :no
    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V
    :no
    invoke-super {p0}, Landroid/app/Activity;->onPause()V
    return-void
.end method

.method protected onResume()V
    .registers 3
    invoke-super {p0}, Landroid/app/Activity;->onResume()V
    iget-object v0, p0, Lpk/gaon/yaadein/Main;->web:Landroid/webkit/WebView;
    if-eqz v0, :no
    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V
    :no
    const-string v0, "window.onPause&&onPause(false)"
    const/4 v1, 0x0
    invoke-virtual {p0, v0, v1}, Lpk/gaon/yaadein/Main;->js(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    return-void
.end method

.method protected onDestroy()V
    .registers 2
    iget-object v0, p0, Lpk/gaon/yaadein/Main;->web:Landroid/webkit/WebView;
    if-eqz v0, :no
    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V
    const/4 v0, 0x0
    iput-object v0, p0, Lpk/gaon/yaadein/Main;->web:Landroid/webkit/WebView;
    :no
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V
    return-void
.end method

# Back closes a panel or stands up first; only then does it leave the game.
.method public onBackPressed()V
    .registers 3
    const-string v0, "!!(window.onBack&&onBack())"
    new-instance v1, Lpk/gaon/yaadein/Back;
    invoke-direct {v1, p0}, Lpk/gaon/yaadein/Back;-><init>(Lpk/gaon/yaadein/Main;)V
    invoke-virtual {p0, v0, v1}, Lpk/gaon/yaadein/Main;->js(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    return-void
.end method
