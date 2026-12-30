// 游戏的桌面外壳：用 Windows 自带的 WebView2 显示打包在 exe 里的网页文件
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n);

    public static readonly string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ImperialState");

    public static byte[] Res(string name)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (s == null) return null;
            MemoryStream m = new MemoryStream(); s.CopyTo(m); return m.ToArray();
        }
    }

    [STAThread]
    static void Main()
    {
        // 两个依赖库也打包在 exe 里，直接从内存载入
        AppDomain.CurrentDomain.AssemblyResolve += delegate(object o, ResolveEventArgs e)
        {
            byte[] b = Res(new AssemblyName(e.Name).Name + ".dll");
            return b == null ? null : Assembly.Load(b);
        };
        bool first;
        using (Mutex one = new Mutex(true, "ImperialState.Game", out first))
        {
            if (!first)
            {
                // 已经开着：把那个窗口叫到前面，避免两个窗口互相覆盖存档
                Process me = Process.GetCurrentProcess();
                foreach (Process q in Process.GetProcessesByName(me.ProcessName))
                    if (q.Id != me.Id && q.MainWindowHandle != IntPtr.Zero) { ShowWindow(q.MainWindowHandle, 9); SetForegroundWindow(q.MainWindowHandle); }
                return;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Run();
        }
    }

    static void Run() { Application.Run(new GameWindow()); }
}

class GameWindow : Form
{
    const string Home = "https://imperial-state.game/";
    readonly WebView2 web = new WebView2();
    bool full, saved;
    Rectangle before;
    FormWindowState beforeState;

    public GameWindow()
    {
        Text = "皇国 万古帝域";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(6, 10, 16);
        StartPosition = FormStartPosition.CenterScreen;
        Rectangle a = Screen.PrimaryScreen.WorkingArea;
        double k = Math.Min(a.Width * .85 / 1280, a.Height * .85 / 720);
        ClientSize = new Size((int)(1280 * k), (int)(720 * k));
        MinimumSize = new Size(760, 480);
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);
        Load += async delegate { await Open(); };
        Activated += delegate { web.Focus(); };
        FormClosing += Closing_;
    }

    async Task Open()
    {
        try
        {
            string bin = Path.Combine(Program.Data, "bin");
            Directory.CreateDirectory(bin);
            string dll = Path.Combine(bin, "WebView2Loader.dll");
            byte[] want = Program.Res("WebView2Loader.dll");
            if (!File.Exists(dll) || new FileInfo(dll).Length != want.Length) File.WriteAllBytes(dll, want);
            CoreWebView2Environment.SetLoaderDllFolderPath(bin);
            CoreWebView2EnvironmentOptions o = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Data, "save"), o);
            await web.EnsureCoreWebView2Async(env);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            MessageBox.Show("这台电脑缺少 Microsoft Edge WebView2 Runtime，游戏打不开。\n请到 Microsoft 官网下载并安装它，再打开游戏。", Text);
            saved = true; Close(); return;
        }
        catch (Exception e)
        {
            MessageBox.Show("游戏打不开：\n" + e.Message, Text);
            saved = true; Close(); return;
        }
        CoreWebView2 c = web.CoreWebView2;
        c.Settings.AreDefaultContextMenusEnabled = false;
        c.Settings.AreDevToolsEnabled = false;
        c.Settings.AreBrowserAcceleratorKeysEnabled = false;
        c.Settings.IsStatusBarEnabled = false;
        c.Settings.IsZoomControlEnabled = false;
        c.Settings.IsPinchZoomEnabled = false;
        c.Settings.IsSwipeNavigationEnabled = false;
        c.AddWebResourceRequestedFilter(Home + "*", CoreWebView2WebResourceContext.All);
        c.WebResourceRequested += delegate(object s, CoreWebView2WebResourceRequestedEventArgs e)
        {
            // 网址就是资源名：js/main.js 对应打包时登记的 js/main.js
            string name = e.Request.Uri == Home ? "index.html" : e.Request.Uri.Substring(Home.Length);
            string type = name.EndsWith(".html") ? "text/html" : name.EndsWith(".css") ? "text/css" : name.EndsWith(".js") ? "text/javascript" : name.EndsWith(".webp") ? "image/webp" : name.EndsWith(".png") ? "image/png" : name.EndsWith(".jpg") ? "image/jpeg" : null;
            byte[] b = type == null ? null : Program.Res(name);
            bool ok = b != null;
            e.Response = c.Environment.CreateWebResourceResponse(new MemoryStream(ok ? b : new byte[0]), ok ? 200 : 404, ok ? "OK" : "Not Found", "Content-Type: " + (type ?? "text/plain") + (type != null && type.StartsWith("image/") ? "" : "; charset=utf-8") + "\r\nCache-Control: no-store");
        };
        c.WebMessageReceived += delegate(object s, CoreWebView2WebMessageReceivedEventArgs e)
        {
            string m = e.TryGetWebMessageAsString();
            if (m == "quit") BeginInvoke(new Action(Close));
            else if (m == "full1") SetFull(true);
            else if (m == "full0") SetFull(false);
        };
        c.NavigationCompleted += delegate { web.Focus(); };
        c.Navigate(Home);
    }

    void SetFull(bool on)
    {
        if (on == full) return;
        full = on;
        if (on)
        {
            beforeState = WindowState; WindowState = FormWindowState.Normal; before = Bounds;
            FormBorderStyle = FormBorderStyle.None; Bounds = Screen.FromControl(this).Bounds;
        }
        else { FormBorderStyle = FormBorderStyle.Sizable; Bounds = before; WindowState = beforeState; }
        web.Focus();
    }

    // 直接关窗也先存进度
    async void Closing_(object s, FormClosingEventArgs e)
    {
        if (saved || web.CoreWebView2 == null) return;
        e.Cancel = true; saved = true;
        try { await Task.WhenAny(web.CoreWebView2.ExecuteScriptAsync("window.saveNow&&saveNow()"), Task.Delay(1500)); } catch (Exception) { }
        web.Dispose();
        Close();
    }
}
