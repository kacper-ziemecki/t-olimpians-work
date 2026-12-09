// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zdjęcia (zdj) - II OIG, etap I

    Obserwacje:
    1. Zdjęcia są domknięte i mają całkowite współrzędne, więc wystarczy rozważać pinezki
       w punktach całkowitych.
    2. Zamiatanie po x: w x = L_i zdjęcie zaczyna działać (+1 na przedziale [D_i, G_i] osi y),
       a po x = P_i przestaje (-1). Przy równym x najpierw dodajemy, potem usuwamy.
    3. Drzewo przedziałowe "dodaj na przedziale, maksimum globalne" po y; po każdym dodaniu
       maksimum w korzeniu to kandydat na wynik.
    Złożoność: O(n log C), C = 400 001.
*/
#include<bits/stdc++.h>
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

const int OFF = 200000, M = 400001;
vector<int> mx, ad; // mx[v] = ad[v] + max(synowie)

void dodaj(int v, int l, int r, int a, int b, int d){
    if(b < l || r < a) return;
    if(a <= l && r <= b){
        mx[v] += d;
        ad[v] += d;
        return;
    }
    int s = (l + r) / 2;
    dodaj(2 * v, l, s, a, b, d);
    dodaj(2 * v + 1, s + 1, r, a, b, d);
    mx[v] = ad[v] + max(mx[2 * v], mx[2 * v + 1]);
}

void solve(){
    int n;
    cin >> n;
    vector<array<int, 4>> zd; // {x, typ (0 - dodaj, 1 - usuń), D, G}
    for(int i = 0; i < n; i++){
        int L, D, P, G;
        cin >> L >> D >> P >> G;
        zd.pb({L, 0, D + OFF, G + OFF});
        zd.pb({P, 1, D + OFF, G + OFF});
    }
    sort(zd.begin(), zd.end());
    mx.assign(4 * M, 0);
    ad.assign(4 * M, 0);
    int wynik = 0;
    for(auto &z : zd){
        if(z[1] == 0){
            dodaj(1, 0, M - 1, z[2], z[3], 1);
            wynik = max(wynik, mx[1]);
        }
        else dodaj(1, 0, M - 1, z[2], z[3], -1);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
