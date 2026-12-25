// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy najwczesniejszego dotarcia na kazdy przystanek, czyli algorytm Dijkstry na czasie.
// 2. Czestotliwosc dzieli 60, wiec na danym przystanku pojazdy linii sa w chwilach o stalej reszcie modulo c. Reszta to suma czasow przejazdu od poczatku linii.
// 3. Kazda linie rozbijamy na krawedzie miedzy sasiednimi przystankami w obie strony: (cel, czas, reszta, c).
// 4. Kto jedzie dalej ta sama linia, nie czeka, bo reszta zgadza sie na nastepnym przystanku.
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

struct kraw{ int cel, czas, reszta, c; };
vector<kraw> g[1005];

void solve(){
    int n, k, x, y, h, m;
    cin >> n >> k >> x >> y >> h >> m;
    while(k--){
        int s, c;
        cin >> s >> c;
        vector<int> p(s), r(s - 1);
        for(int &a : p) cin >> a;
        for(int &a : r) cin >> a;
        int t = 0;
        for(int i = 0; i + 1 < s; i++){ // od poczatku do konca linii
            g[p[i]].pb({p[i + 1], r[i], t % c, c});
            t += r[i];
        }
        t = 0;
        for(int i = s - 1; i > 0; i--){ // z powrotem
            g[p[i]].pb({p[i - 1], r[i - 1], t % c, c});
            t += r[i - 1];
        }
    }
    vector<int> d(n + 1, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> q;
    d[x] = h * 60 + m;
    q.push({d[x], x});
    while(!q.empty()){
        auto [t, v] = q.top();
        q.pop();
        if(t > d[v]) continue;
        for(auto &e : g[v]){
            int czekaj = (e.reszta - t % e.c + e.c) % e.c;
            int nt = t + czekaj + e.czas;
            if(nt < d[e.cel]){
                d[e.cel] = nt;
                q.push({nt, e.cel});
            }
        }
    }
    cout << d[y] / 60 % 24 << ' ' << d[y] % 60 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
