# Answers every https://gaon.local/ request from the APK's assets/www folder.
.class public Lpk/gaon/yaadein/Client;
.super Landroid/webkit/WebViewClient;

.field private a:Lpk/gaon/yaadein/Main;

.method public constructor <init>(Lpk/gaon/yaadein/Main;)V
    .registers 2
    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V
    iput-object p1, p0, Lpk/gaon/yaadein/Client;->a:Lpk/gaon/yaadein/Main;
    return-void
.end method

.method public static type(Ljava/lang/String;)Ljava/lang/String;
    .registers 3
    const-string v0, ".html"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :a
    const-string v0, "text/html"
    return-object v0
    :a
    const-string v0, ".js"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :b
    const-string v0, "text/javascript"
    return-object v0
    :b
    const-string v0, ".json"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :c
    const-string v0, "application/json"
    return-object v0
    :c
    const-string v0, ".jpg"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :d
    const-string v0, "image/jpeg"
    return-object v0
    :d
    const-string v0, ".png"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :e
    const-string v0, "image/png"
    return-object v0
    :e
    const-string v0, ".woff2"
    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :f
    const-string v0, "font/woff2"
    return-object v0
    :f
    const-string v0, "application/octet-stream"
    return-object v0
.end method

.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .registers 8
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;
    move-result-object v0
    const-string v1, "gaon.local"
    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;
    move-result-object v2
    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    if-nez v1, :mine
    const/4 v0, 0x0
    return-object v0
    :mine
    invoke-virtual {v0}, Landroid/net/Uri;->getPath()Ljava/lang/String;
    move-result-object v1
    const-string v2, "www"
    invoke-virtual {v2, v1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    :try_a
    iget-object v3, p0, Lpk/gaon/yaadein/Client;->a:Lpk/gaon/yaadein/Main;
    invoke-virtual {v3}, Lpk/gaon/yaadein/Main;->getAssets()Landroid/content/res/AssetManager;
    move-result-object v3
    invoke-virtual {v3, v2}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;
    move-result-object v3
    :try_b
    .catch Ljava/io/IOException; {:try_a .. :try_b} :missing
    invoke-static {v1}, Lpk/gaon/yaadein/Client;->type(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    const-string v2, "utf-8"
    new-instance v0, Landroid/webkit/WebResourceResponse;
    invoke-direct {v0, v1, v2, v3}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    return-object v0
    :missing
    move-exception v0
    const-string v1, "text/plain"
    const-string v2, "utf-8"
    new-instance v3, Ljava/io/ByteArrayInputStream;
    const/4 v4, 0x0
    new-array v4, v4, [B
    invoke-direct {v3, v4}, Ljava/io/ByteArrayInputStream;-><init>([B)V
    new-instance v0, Landroid/webkit/WebResourceResponse;
    invoke-direct {v0, v1, v2, v3}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    return-object v0
.end method

# If Android kills the WebView's own process (low memory), start again instead of crashing.
.method public onRenderProcessGone(Landroid/webkit/WebView;Landroid/webkit/RenderProcessGoneDetail;)Z
    .registers 4
    iget-object v0, p0, Lpk/gaon/yaadein/Client;->a:Lpk/gaon/yaadein/Main;
    invoke-virtual {v0}, Lpk/gaon/yaadein/Main;->recreate()V
    const/4 v0, 0x1
    return v0
.end method
