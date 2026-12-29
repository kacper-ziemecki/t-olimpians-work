// Trzymamy zbiór wierzchołków, w których może być prezent. W drzewie binarnym zawsze jest poddrzewo mające
// od około 1/3 do 2/3 tego zbioru, więc pytanie o najlepiej dzielące poddrzewo wystarcza na 35 zapytań.
#include <bits/stdc++.h>
#include "trelib.h"
using namespace std;

int main() {
    int n = DajN();
    vector<int> p = DajRodzicow();
    vector<int> kandydaci(n), rozmiar(n + 1, 0);
    vector<char> wPoddrzewie(n + 1, 0);
    iota(kandydaci.begin(), kandydaci.end(), 1);      // rosnąco, więc rodzic jest przed dziećmi

    while (kandydaci.size() > 1) {
        int korzen = kandydaci[0], ile = kandydaci.size();
        for (int v : kandydaci) rozmiar[v] = 1;
        for (int i = ile - 1; i > 0; i--) rozmiar[p[kandydaci[i] - 2]] += rozmiar[kandydaci[i]];

        int x = kandydaci[1];
        auto gorzej = [&](int v) { return max(rozmiar[v], ile - rozmiar[v]); };
        for (int v : kandydaci) if (v != korzen && gorzej(v) < gorzej(x)) x = v;

        bool jest = Zapytaj(x);
        vector<int> nowi;
        for (int v : kandydaci) {
            wPoddrzewie[v] = v == x || (v != korzen && wPoddrzewie[p[v - 2]]);
            if ((bool)wPoddrzewie[v] == jest) nowi.push_back(v);
        }
        kandydaci = nowi;
    }
    Odpowiedz(kandydaci[0]);
    return 0;
}
