// Dla prawdziwego p dokładna wartość wielomianu (bez modulo) różni się od zwróconego hasza o wielokrotność M.
// Próbujemy każdego p: NWD dwóch takich różnic jest ogromny tylko dla dobrego p. Napisy, które mają równe hasze
// modulo ten NWD, mają je też równe modulo M, a parę takich napisów szybko znajduje losowanie (paradoks dnia urodzin).
#include "zly.h"
#include <bits/stdc++.h>
using namespace std;

// dla 9 liter i p <= 128 wynik mieści się w long long
long long dokladnie(const string& s, int p) {
    long long w = 0;
    for (char c : s) w = w * p + (c - 'a' + 1);
    return w;
}
long long nwd(long long a, long long b) {
    while (b) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

mt19937 los(176782206);
string losowy() {
    string s(9, 'a');
    for (char& c : s) c = 'a' + los() % 26;
    return s;
}

int main() {
    init();

    string a = "zyxzabcrs", b = "qwertyuio";
    pair<int, int> h = Test(a, b);

    int p = 0;
    long long g = 0;
    for (int q = 27; q <= 128; q++) {
        long long d = nwd(llabs(dokladnie(a, q) - h.first), llabs(dokladnie(b, q) - h.second));
        if (d > g) g = d, p = q;
    }

    unordered_map<long long, string> bylo;
    while (true) {
        string x = losowy();
        long long w = dokladnie(x, p) % g;
        auto it = bylo.find(w);
        if (it != bylo.end() && it->second != x) {
            Test(it->second, x);               // równe hasze: biblioteka kończy program
            return 0;
        }
        bylo[w] = x;
    }
}
