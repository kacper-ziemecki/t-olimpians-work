// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Gdyby ruchy mozna bylo cofac, skoczek dotarlby do kraty rozpietej na wektorach. Krata to wszystkie pola, gdy NWD wszystkich wyznacznikow par wektorow wynosi 1.
// 2. Cofanie ruchow jest mozliwe, gdy wektory nie leza w jednej domknietej polplaszczyznie. Wtedy pewna suma ruchow z dodatnimi wspolczynnikami daje zero.
// 3. Wektory leza w polplaszczyznie, gdy dla pewnego niezerowego wektora wszystkie pozostale sa po jednej jego stronie. Wystarczy wiec sprawdzic, czy kazdy wektor ma inny scisle z lewej i inny scisle z prawej.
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

void solve(){
    int t;
    cin >> t;
    while(t--){
        int n, nwd = 0;
        cin >> n;
        vector<pair<int,int>> v(n);
        for(auto &[x, y] : v) cin >> x >> y;
        bool ok = 1;
        for(auto [x, y] : v){
            if(x == 0 && y == 0) continue;
            bool lewo = 0, prawo = 0;
            for(auto [a, b] : v){
                int wyz = x * b - y * a;
                if(wyz > 0) lewo = 1;
                if(wyz < 0) prawo = 1;
                nwd = __gcd(nwd, abs(wyz));
            }
            if(!lewo || !prawo) ok = 0;
        }
        cout << (ok && nwd == 1 ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
