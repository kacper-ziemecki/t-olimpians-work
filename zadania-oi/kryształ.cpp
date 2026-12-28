// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stany 1, 2, -1, -2 ukladamy na okregu co 90 stopni. Na drodze bez par niestabilnych kazdy krok to obrot o 0 lub 90 stopni w jedna ze stron.
// 2. Idac brzegiem prostokata liczymy, ile razy stan obiegl okrag. Na brzegu krysztalu atomy przeciwlegle wiruja przeciwnie, wiec ta liczba jest nieparzysta.
// 3. Dzielimy prostokat linia i zamrazamy atomy na niej. Jesli jest tam para niestabilna, to koniec. Jesli nie, liczby obiegow obu czesci sumuja sie do liczby nieparzystej, wiec jedna z czesci tez ma nieparzysta i przechodzimy do niej.
// 4. W kwadracie 2 x 2 bez par niestabilnych liczba obiegow jest zerem, wiec na koncu para musi sie znalezc na przekatnej.
// 5. Tniemy zawsze dluzszy bok. Zamrozen jest n + 2(n/2 + n/4 + ...), czyli najwyzej 3n.
// 6. To zadanie z biblioteka krysztal.h. Stany zapamietujemy, zeby nie zamrazac dwa razy tego samego atomu.
#include<bits/stdc++.h>
#include "krysztal.h"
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

unordered_map<int, int> pam;

// stan atomu jako kat: 0, 1, 2, 3 (razy 90 stopni)
int stan(int x, int y){
    auto it = pam.find(x * 10001 + y);
    if(it != pam.end()) return it->second;
    int s = zamroz(x, y);
    return pam[x * 10001 + y] = s > 0 ? s - 1 : 1 - s;
}

// zglasza pare, jesli jest niestabilna
bool para(int x1, int y1, int x2, int y2){
    if((stan(x1, y1) + 2) % 4 != stan(x2, y2)) return 0;
    niestabilna(x1, y1, x2, y2);
    return 1;
}

// czy na brzegu prostokata liczba obiegow jest nieparzysta
bool nieparzysta(int x1, int y1, int x2, int y2){
    int pop = stan(x1, y1), suma = 0;
    auto krok = [&](int x, int y){
        int s = stan(x, y), r = (s - pop + 4) % 4;
        suma += r == 3 ? -1 : r;
        pop = s;
    };
    for(int x = x1 + 1; x <= x2; x++) krok(x, y1);
    for(int y = y1 + 1; y <= y2; y++) krok(x2, y);
    for(int x = x2 - 1; x >= x1; x--) krok(x, y2);
    for(int y = y2 - 1; y >= y1; y--) krok(x1, y);
    return suma / 4 % 2;
}

void solve(){
    int x1 = 1, y1 = 1, x2 = rozmiar(), y2 = x2;
    pam.reserve(1 << 17);
    while(x2 - x1 > 1 || y2 - y1 > 1){
        if(x2 - x1 >= y2 - y1){
            int s = (x1 + x2) / 2;
            for(int y = y1; y < y2; y++) if(para(s, y, s, y + 1)) return;
            if(nieparzysta(x1, y1, s, y2)) x2 = s;
            else x1 = s;
        }
        else{
            int s = (y1 + y2) / 2;
            for(int x = x1; x < x2; x++) if(para(x, s, x + 1, s)) return;
            if(nieparzysta(x1, y1, x2, s)) y2 = s;
            else y1 = s;
        }
    }
    if(!para(x1, y1, x2, y2)) para(x1, y2, x2, y1);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
