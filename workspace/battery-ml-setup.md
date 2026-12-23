# Windows 从零搭建电池 SOH 机器学习环境｜Python 3.9.25 + PyTorch 2.0.1 + CUDA 11.8

我在 Windows 笔记本上给电池 SOH（健康状态）研究搭了一个独立的 Conda 环境，用来读循环数据、画图和训练模型。这里按重装时的顺序记录命令，也记下这次遇到的 Conda 缓存、NumPy 兼容性和 VS Code 终端问题。

## 0. 先记下跑通的版本

| 项目 | 本机记录 |
| --- | --- |
| 系统与显卡 | Windows 64 位，NVIDIA GeForce RTX 3050 Laptop GPU |
| Anaconda / 环境 | `D:\anaconda` / `battery` |
| Python | `3.9.25` |
| PyTorch / torchvision / torchaudio | `2.0.1+cu118` / `0.15.2+cu118` / `2.0.2+cu118` |
| PyTorch CUDA 构建版本 | `11.8` |
| NumPy / pandas | `1.26.4` / `2.3.3` |
| JupyterLab | `4.5.11` |
| XGBoost / SHAP / Optuna / TensorBoard | `2.1.4` / `0.46.0` / `4.2.1` / `2.17.1` |
| greenlet | `3.1.1` |

最初想装 PyTorch 2.1 或以上，最后验收的是 2.0.1。如果某个复现项目明确要求 `torch>=2.1`，需要另建环境按项目依赖安装。这里保留本机跑通的组合。

## 1. 安装 Anaconda，检查显卡驱动

从 Anaconda 官网下载 Windows 64 位安装包。我把 Anaconda 装在 `D:\anaconda`。装好后，从开始菜单打开 **Anaconda Prompt**，后面的安装命令都在这里执行。

```bat
conda --version
nvidia-smi
```

`nvidia-smi` 应能列出 RTX 3050 Laptop GPU。它顶部的 CUDA Version 表示驱动支持的 CUDA 版本，与后面 `torch.version.cuda` 显示的 PyTorch 构建版本可以不同。安装官方 CUDA wheel 来运行 PyTorch 时，通常只需要兼容的 NVIDIA 驱动，wheel 会带上所需的 CUDA 运行库。

## 2. 建立独立的 Python 3.9 环境

```bat
conda create -n battery python=3.9.25 -y
conda activate battery
python --version
where python
python -m pip --version
```

本机首先应找到 `D:\anaconda\envs\battery\python.exe`。后续使用 `python -m pip`，这样包会装到这条命令实际使用的 Python 环境里。

我第一次建环境报 `WinError 2`，提示 Conda 缓存目录里找不到 OpenSSL 包。这次处理办法是先清理缓存，再重建：

```bat
conda clean --all -y
conda env list
```

如果列表里还存在本次失败留下、且没有需要保留内容的 `battery` 环境，在退出该环境后执行 `conda env remove -n battery -y`，再重跑创建命令。

## 3. 装 PyTorch GPU 版和数据分析包

先确认提示符上有 `(battery)`。下面用 PyTorch 官方 cu118 源安装配套的三个包：

```bat
python -m pip install numpy==1.26.4
python -m pip install torch==2.0.1 torchvision==0.15.2 torchaudio==2.0.2 --index-url https://download.pytorch.org/whl/cu118
python -m pip install pandas==2.3.3 scipy matplotlib seaborn scikit-learn
```

安装记录里 NumPy 一度到了 2.0.2。我把它固定回 1.26.4，以兼容这套旧版 PyTorch 的 NumPy 接口。以后加包后，可以用 `python -m pip show numpy` 核对版本。SciPy、Matplotlib、Seaborn 和 scikit-learn 的补丁版本用本机导出的清单为准。

## 4. 用矩阵乘法验收 GPU

新建 `test.py`，运行 `python test.py`：

```python
import sys

import numpy as np
import pandas as pd
import torch
import torchaudio
import torchvision

print("Python:", sys.version.split()[0], sys.executable)
print("PyTorch:", torch.__version__)
print("torchvision:", torchvision.__version__)
print("torchaudio:", torchaudio.__version__)
print("NumPy / pandas:", np.__version__, pd.__version__)
print("PyTorch CUDA:", torch.version.cuda)
print("CUDA available:", torch.cuda.is_available())

if torch.cuda.is_available():
    print("GPU:", torch.cuda.get_device_name(0))
    x = torch.randn(128, 128, device="cuda")
    print("Matrix device:", (x @ x).device)
    print("NumPy interop:", torch.from_numpy(np.array([1.0])).numpy())
```

本机验收时，PyTorch 显示 `2.0.1+cu118`，CUDA 可用性为 `True`，GPU 矩阵乘法的结果设备为 `cuda:0`。如果 `torch.version.cuda` 是 `None`，先核对解释器和 PyTorch 构建版本。如果显示 `11.8` 但可用性为 `False`，再用 `nvidia-smi` 检查驱动是否能识别显卡。

## 5. 补齐建模、调参和解释工具

之前批量安装时，`greenlet` 的 wheel 构建失败。我先从 PyPI 安装匹配的预编译 wheel，再分开安装这四个包：

```bat
python -m pip install --only-binary=:all: --index-url https://pypi.org/simple greenlet==3.1.1
python -m pip install xgboost==2.1.4
python -m pip install shap==0.46.0
python -m pip install optuna==4.2.1
python -m pip install tensorboard==2.17.1
python -m pip check
python -c "import xgboost, shap, optuna, tensorboard; print('Imports OK')"
```

XGBoost 可以做 SOH 回归基线，SHAP 用于解释特征贡献，Optuna 用于搜索超参数，TensorBoard 用于看训练曲线。

## 6. 配置 JupyterLab 和 VS Code

在 `battery` 环境里安装 JupyterLab，并注册内核：

```bat
python -m pip install jupyterlab==4.5.11 ipykernel
python -m ipykernel install --user --name battery --display-name "Python (battery)"
python -m jupyterlab
```

打开 Notebook 后选 `Python (battery)`，在单元格里运行 `import sys; print(sys.executable)`，核对是否指向 `battery`。

在 VS Code 安装微软的 Python 扩展，按 `Ctrl+Shift+P`，选择 **Python: Select Interpreter**，选 `D:\anaconda\envs\battery\python.exe`。用 **Run Python File in Terminal** 或 `python test.py` 执行脚本。Live Server 打开的 `localhost` 页面用于预览网页。

我在 VS Code 的 PowerShell 终端遇到 `PSSecurityException`。可用 **Terminal: Select Default Profile** 选择 **Command Prompt**，新开 CMD 后执行：

```bat
call D:\anaconda\Scripts\activate.bat D:\anaconda\envs\battery
where python
python test.py
```

## 7. 留一份可回看的版本清单

在 `battery` 环境和项目目录下运行：

```bat
python -m pip check
conda env export --no-builds > battery-environment.yml
python -m pip freeze > battery-pip-freeze.txt
```

换电脑时，先用上面的 CUDA wheel 命令装 PyTorch，再按清单核对其他依赖。Conda 导出的 YAML 如果含有本机 `prefix` 路径，迁移前可以去掉这一行。

## 参考资料

- [Conda 的 Windows 安装文档](https://docs.conda.io/projects/conda/en/26.9.x/user-guide/install/windows.html)
- [PyTorch 历史版本与 CUDA 安装命令](https://pytorch.org/get-started/previous-versions/#v201)
- [Anaconda 与 VS Code 配置说明](https://www.anaconda.com/docs/getting-started/guides/ides/main)
