.class public Lpk/gaon/yaadein/Back;
.super Ljava/lang/Object;
.implements Landroid/webkit/ValueCallback;

.field private a:Lpk/gaon/yaadein/Main;

.method public constructor <init>(Lpk/gaon/yaadein/Main;)V
    .registers 2
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lpk/gaon/yaadein/Back;->a:Lpk/gaon/yaadein/Main;
    return-void
.end method

.method public onReceiveValue(Ljava/lang/Object;)V
    .registers 4
    const-string v0, "true"
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-nez v0, :no
    iget-object v0, p0, Lpk/gaon/yaadein/Back;->a:Lpk/gaon/yaadein/Main;
    const/4 v1, 0x1
    invoke-virtual {v0, v1}, Lpk/gaon/yaadein/Main;->moveTaskToBack(Z)Z
    :no
    return-void
.end method
