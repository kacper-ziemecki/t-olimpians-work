// Zamiana pozycji 1 i k zmienia liczbę inwersji o +-(1 + 2c), z czego znamy miejsce nowej wartości wśród poprzednich.
// Po n - 1 takich zamianach znamy całą kolejność i sortujemy ją po cyklach: razem najwyżej 2n - 1 zamian.
#include <bits/stdc++.h>
#include "porlib.h"
using namespace std;

int zamien(int a, int b) {
    int inwersje = Zamiana(a, b);
    if (inwersje == 0) exit(0);          // gotowe, dalej nie wolno już pytać
    return inwersje;
}

int main() {
    int n = DajN();
    int inw = zamien(1, 1);              // niczego nie zmienia, podaje liczbę inwersji

    // rosnaco: początkowe pozycje 1..k w kolejności rosnących numerów prezentów
    vector<int> rosnaco = {1};
    for (int k = 2; k <= n; k++) {
        // teraz na pozycji 1 stoi prezent, który na początku był na pozycji k - 1
        int nowe = zamien(1, k), d = nowe - inw;
        inw = nowe;
        int miejsce = find(rosnaco.begin(), rosnaco.end(), k - 1) - rosnaco.begin();
        int c = (abs(d) - 1) / 2;        // tyle numerów leży między numerami tych dwóch prezentów
        rosnaco.insert(rosnaco.begin() + (d > 0 ? miejsce + 1 + c : miejsce - c), k);
    }

    // po zamianach kolejność to p_n, p_1, p_2, ..., p_(n-1)
    vector<int> p(n + 1), teraz(n + 1), gdzie(n + 1);
    for (int i = 0; i < n; i++) p[rosnaco[i]] = i + 1;
    teraz[1] = p[n];
    for (int i = 2; i <= n; i++) teraz[i] = p[i - 1];
    for (int i = 1; i <= n; i++) gdzie[teraz[i]] = i;
    for (int i = 1; i <= n; i++) {
        if (teraz[i] == i) continue;
        int j = gdzie[i];
        zamien(i, j);
        gdzie[teraz[i]] = j;
        swap(teraz[i], teraz[j]);
    }
    return 0;
}
