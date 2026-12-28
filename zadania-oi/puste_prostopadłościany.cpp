// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najlepszy prostopadloscian ma wysokosc rowna z pewnego punktu albo 10^6.
// 2. Punkty dodajemy rosnaco po z. Dla wysokosci z przeszkadzaja tylko punkty o mniejszym z.
// 3. Na plaszczyznie licza sie tylko punkty minimalne: tworza schodki (x rosnie, y maleje).
// 4. Najwiekszy pusty prostokat dotyka dwoch sasiednich schodkow, wiec po dodaniu punktu przegladamy schodki w O(n). Razem O(n^2).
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

const int M = 1000000;

void solve(){
    int n;
    cin >> n;
    vector<array<int,3>> p(n); // z, x, y
    for(auto &q : p) cin >> q[1] >> q[2] >> q[0];
    sort(p.begin(), p.end());
    p.pb({M, M, M}); // wysokosc 10^6

    map<int, int> sch = {{0, M}, {M, 0}}; // schodki: x -> y, na koncach straznicy
    long long pole = (long long)M * M, naj = 0;
    int bx = M, by = M, wx = 0, wy = 0, wz = 0;
    for(auto &q : p){
        if(pole * q[0] > naj){
            naj = pole * q[0];
            wx = bx;
            wy = by;
            wz = q[0];
        }
        int x = q[1], y = q[2];
        auto it = prev(sch.upper_bound(x));
        if(x == M || y == M || it->second <= y) continue; // punkt nic nie zmienia
        // usuwamy schodki przykryte przez nowy punkt
        it = sch.lower_bound(x);
        while(it->second >= y) it = sch.erase(it);
        sch[x] = y;
        pole = 0;
        for(auto a = sch.begin(), b = next(a); b != sch.end(); a++, b++)
            if((long long)b->first * a->second > pole){
                bx = b->first;
                by = a->second;
                pole = (long long)bx * by;
            }
    }
    cout << wx << ' ' << wy << ' ' << wz << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
