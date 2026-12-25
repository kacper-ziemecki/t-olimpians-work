// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zbior mozliwych x to zawsze ciag arytmetyczny: base + D*i dla 0 <= i < C. Odpowiedz '/' wycina z niego spojny kawalek, a '%' z m wzglednie pierwszym z D mnozy krok razy m.
// 2. Dwoch kandydatow p < r rozroznia m = r: iloraz to 0 lub 1, a reszta to p lub 0.
// 3. Gdy C <= D-1, wystarczy m = D-1: okno dlugosci m zawiera jednego kandydata, a reszty wszystkich sa rozne.
// 4. Dla D > 1 wybieramy m = D(D-1)-1: po '/' zostaje najwyzej D-1 kandydatow, a po '%' krok jest tak duzy, ze dziala punkt 3.
// 5. Dla D = 1 odpowiedzi '/' zmniejszaja przedzial kolejno do 1892, 4 i 2, a po kazdej odpowiedzi '%' pozostale pytania wystarczaja. Razem najwyzej 4 pytania dla n < 2^64.
#include<bits/stdc++.h>
#include "skalib.h"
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

typedef unsigned long long ull;

void solve(){
    ull n = daj_ograniczenie();
    ull base = 1, D = 1, C = n;
    while(C > 1){
        if(C == 2){
            // dwoch kandydatow: base i base + D
            auto r = zapytaj(base + D);
            if((r.first == '%') == (r.second == 0)) base += D;
            break;
        }
        ull m;
        if(D == 1) m = C <= 4 ? 2 : C <= 1892 ? 4 : 1892;
        else if(C <= D - 1) m = D - 1;
        else m = D * (D - 1) - 1;
        auto r = zapytaj(m);
        if(r.first == '/'){
            // x lezy w [lo, hi]
            ull lo = r.second * m, hi = lo + min(m - 1, ULLONG_MAX - lo), last = base + D * (C - 1);
            if(base < lo) base += ((lo - base - 1) / D + 1) * D;
            if(last > hi) last -= ((last - hi - 1) / D + 1) * D;
            C = (last - base) / D + 1;
        }
        else{
            // D*i = w - base (mod m); odwrotnosc D to 1 (m = D-1) albo D-1 (m = D(D-1)-1)
            ull inv = D > 1 && m != D - 1 ? D - 1 : 1;
            ull i = (r.second + m - base % m) % m * inv % m;
            base += D * i;
            C = (C - 1 - i) / m + 1;
            D *= m;
        }
    }
    odpowiedz(base);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
