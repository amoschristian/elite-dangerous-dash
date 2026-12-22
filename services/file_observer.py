import fnmatch
from pathlib import Path
from typing import Callable
import time

from watchdog.events import FileSystemEventHandler
from watchdog.observers import Observer


class _FileObserver(FileSystemEventHandler):
    def __init__(self, target_file: Path = None, callback: Callable = None, pattern: str = None) -> None:
        self.target_file = target_file.resolve() if target_file is not None else None
        self.pattern = pattern
        self.callback = callback

    def _matches(self, path: Path) -> bool:
        if self.pattern is not None:
            return fnmatch.fnmatch(path.name, self.pattern)
        return path == self.target_file

    def _handle(self, event) -> None:
        if event.is_directory:
            return

        time.sleep(0.1)
        path = Path(event.src_path).resolve()

        if not self._matches(path):
            return

        try:
            self.callback(path)
        except Exception as e:
            print(f"file_observer callback error for {path}: {e}")

    def on_modified(self, event) -> None:
        self._handle(event)

    def on_created(self, event) -> None:
        self._handle(event)


class FileWatcher:
    def __init__(self) -> None:
        self._observer = Observer()

    def watch(self, path: Path, callback: Callable) -> None:
        self._observer.schedule(
            _FileObserver(path, callback),
            str(path.parent),
            recursive=False,
        )

    def watch_pattern(self, directory: Path, pattern: str, callback: Callable) -> None:
        self._observer.schedule(
            _FileObserver(callback=callback, pattern=pattern),
            str(directory),
            recursive=False,
        )

    def start(self) -> None:
        self._observer.start()

    def stop(self) -> None:
        self._observer.stop()
        self._observer.join()
