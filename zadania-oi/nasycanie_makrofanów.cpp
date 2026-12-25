// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stan to (stopien nasycenia, temperatura) - tylko 145 * 20 stanow, wiec programowanie dynamiczne.
// 2. koszt[i][t] = najmniejszy koszt dojscia od stopnia i z temperatura t do stopnia N (liczymy od konca).
// 3. Zapamietujemy wybrana zmiane w kazdym stanie i odtwarzamy sciezke dla kazdej temperatury poczatkowej.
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

const int INF = 1e9;
int koszt[150][50], wybor[150][50];

void solve(){
    int n;
    string s;
    cin >> n;
    getline(cin, s); // reszta pierwszego wiersza
    vector<vector<int>> zm(n);
    for(auto &v : zm){
        getline(cin, s);
        stringstream ss(s);
        int x;
        while(ss >> x) v.pb(x);
    }

    for(int i = 0; i < n; i++) fill(koszt[i], koszt[i] + 50, INF);
    for(int i = n - 1; i >= 0; i--)
        for(int t = 15; t <= 34; t++)
            for(int d : zm[i]){
                if(t + d < 15 || t + d > 34 || koszt[i + 1][t + d] == INF) continue;
                int k = koszt[i + 1][t + d] + abs(d);
                if(k <= koszt[i][t]) koszt[i][t] = k, wybor[i][t] = d;
            }

    for(int start = 15; start <= 34; start++){
        if(koszt[0][start] == INF){
            cout << "NIE" << endl;
            continue;
        }
        int t = start;
        for(int i = 0; i < n; i++){ // odtwarzanie sciezki
            int d = wybor[i][t];
            cout << d << " \n"[i + 1 == n];
            t += d;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
