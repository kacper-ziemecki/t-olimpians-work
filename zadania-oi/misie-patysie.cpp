// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bez ograniczenia to gra Wythoffa. Pozycje przegrane to pary (a, a+d) dla d = 0, 1, 2, ..., gdzie a to najmniejsza liczba, ktorej nie bylo w poprzednich parach.
// 2. Z ograniczeniem K pozycja jest przegrana dokladnie wtedy, gdy reszty (m, p) modulo K+1 tworza pare przegrana Wythoffa (sprawdzone programem dla malych K).
// 3. Wystarczy wiec policzyc pary o liczbach <= K i grac na resztach: zabieramy z jednej kupki albo po rowno z obu, zeby trafic w pare przegrana.
// 4. Przy ruchu po rowno roznica d sie nie zmienia, wiec celem jest para numer d.
// 5. To zadanie z biblioteka: zamiast main piszemy dwie funkcje.
#include<bits/stdc++.h>
#include "mis.h"
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

int K;
vector<int> para, mala; // para[x] - partner liczby x (-1, gdy wiekszy niz K), mala[d] - mniejsza liczba z pary o roznicy d

void poczatek(int, int, int mpo){
    K = mpo;
    para.assign(K + 1, -1);
    for(int a = 0, d = 0; ; d++){
        while(a <= K && para[a] >= 0) a++;
        if(a + d > K) break;
        para[a] = a + d;
        para[a + d] = a;
        mala.pb(a);
    }
}

void ruch_bolka(int m, int p, int *bm, int *bp){
    int a = m % (K + 1), b = p % (K + 1), d = abs(a - b);
    *bm = *bp = 0;
    if(para[a] >= 0 && para[a] < b) *bp = b - para[a];
    else if(para[b] >= 0 && para[b] < a) *bm = a - para[b];
    else if(d < (int)mala.size() && mala[d] < min(a, b)) *bm = *bp = min(a, b) - mala[d];
    else (m ? *bm : *bp) = 1; // pozycja przegrana, dowolny ruch
}
