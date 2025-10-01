###macOS Instructions

1️⃣ Install dependencies

Install Homebrew (if not already installed):

/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"


2)Install OpenMP runtime:

brew install libomp


3)Set up Python virtual environment:

python3 -m venv myenv
source myenv/bin/activate
pip install pandas matplotlib

4)Compile the program
clang -Xpreprocessor -fopenmp dot_product.c -o dot_product \
  -I$(brew --prefix libomp)/include \
  -L$(brew --prefix libomp)/lib -lomp

3️) Run the program
./dot_product


Prints Threads, AvgTime(s), Speedup in terminal

Generates CSV: results.csv

Saves graphs:

runtime_vs_threads.png

speedup_vs_threads.png



FOR WINDOWS
1️⃣ Install dependencies

Install MinGW-w64 (GCC with OpenMP support):

https://www.mingw-w64.org/downloads/

Make sure gcc is added to your PATH.

2)Install Python 3 and pip if not installed.

Create a Python virtual environment:

python -m venv myenv
myenv\Scripts\activate
pip install pandas matplotlib

3)Compile the program

Open Command Prompt and run:

gcc -fopenmp dot_product.c -o dot_product.exe

4) Run the program
dot_product.exe



Notes

Adjust vector size N in dot_product.c according to your system RAM:

N = 1e7 → safe for most systems (~80 MB per vector)

N = 1e9 → requires ~8 GB RAM total

Always activate your Python virtual environment before running the program.