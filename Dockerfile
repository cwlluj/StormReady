# Builds and runs the StormReady C++ server on a hosting service (Linux)
FROM gcc:13

WORKDIR /app
COPY . .

# compile the C++ server (Linux needs -pthread, not -lws2_32)
RUN g++ -std=c++17 -O2 -pthread server.cpp -o server

# the hosting service sets the PORT; server.cpp reads it
CMD ["./server"]