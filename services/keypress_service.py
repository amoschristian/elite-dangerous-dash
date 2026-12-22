import sys

_is_windows = sys.platform == "win32"

if _is_windows:
    import ctypes
    from ctypes import wintypes

    user32 = ctypes.windll.user32
    kernel32 = ctypes.windll.kernel32

    _ed_hwnd = None
    _EnumWindowsProc = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)

    PM_NOREMOVE = 0x0001


    def _find_elite_window():
        global _ed_hwnd
        if _ed_hwnd and user32.IsWindow(_ed_hwnd):
            return _ed_hwnd

        for title in ["Elite - Dangerous (CLIENT)", "Elite - Dangerous", "Elite Dangerous"]:
            hwnd = user32.FindWindowW(None, title)
            if hwnd:
                _ed_hwnd = hwnd
                return hwnd

        found = [None]

        def enum_cb(hwnd, _):
            if found[0]:
                return False
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buf = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buf, length + 1)
                txt = buf.value
                if "Elite" in txt and "Dangerous" in txt:
                    found[0] = hwnd
                    return False
            return True

        user32.EnumWindows(_EnumWindowsProc(enum_cb), 0)
        if found[0]:
            _ed_hwnd = found[0]
        return _ed_hwnd


    def refocus_elite():
        hwnd = _find_elite_window()
        if not hwnd:
            return

        fg = user32.GetForegroundWindow()
        if fg == hwnd:
            return

        msg = wintypes.MSG()
        user32.PeekMessageW(ctypes.byref(msg), None, 0, 0, PM_NOREMOVE)

        if user32.IsIconic(hwnd):
            user32.ShowWindow(hwnd, 9)

        fg_thread = user32.GetWindowThreadProcessId(fg, None)
        cur_thread = kernel32.GetCurrentThreadId()
        if fg_thread != cur_thread:
            user32.AttachThreadInput(cur_thread, fg_thread, True)
        user32.SetForegroundWindow(hwnd)
        user32.BringWindowToTop(hwnd)
        if fg_thread != cur_thread:
            user32.AttachThreadInput(cur_thread, fg_thread, False)


else:

    def refocus_elite():
        return None
