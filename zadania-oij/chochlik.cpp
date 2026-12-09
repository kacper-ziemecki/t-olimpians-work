// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Chochlik (cho) - IV OIG, etap III

    Obserwacje:
    1. Kierunek obrotu koła to 0/1. Połączenie A wymusza równe kierunki, B - różne
       (różnica parzystości 0 lub 1).
    2. Wydział działa poprawnie, gdy te warunki są niesprzeczne - w każdej spójnej
       składowej da się przypisać kierunki. Sprawdzamy to find-union z parzystością
       (par[v] - kierunek v względem korzenia jego zbioru).
    Złożoność: O((k + p) * log k) na wydział.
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

vector<int> rep, parz;

pair<int, int> znajdz(int v){ // (korzeń, parzystość v względem korzenia)
    int p = 0;
    while(rep[v] != v){ p ^= parz[v]; v = rep[v]; }
    return {v, p};
}

void solve(){
    int d;
    cin >> d;
    while(d--){
        int k, p;
        cin >> k >> p;
        rep.resize(k + 1); parz.assign(k + 1, 0);
        vector<int> roz(k + 1, 1);
        iota(rep.begin(), rep.end(), 0);
        bool ok = true;
        for(int i = 0; i < p; i++){
            int a, b;
            char c;
            cin >> a >> b >> c;
            int r = (c == 'B'); // wymagana różnica kierunków
            auto [ra, pa] = znajdz(a);
            auto [rb, pb] = znajdz(b);
            if(ra == rb){ if((pa ^ pb) != r) ok = false; continue; }
            if(roz[ra] < roz[rb]){ swap(ra, rb); swap(pa, pb); }
            rep[rb] = ra; parz[rb] = pa ^ pb ^ r; roz[ra] += roz[rb]; // łączenie wg rozmiaru
        }
        cout << (ok ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
