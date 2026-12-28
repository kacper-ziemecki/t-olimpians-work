// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wiersze i kolumny sa niezalezne: wieza i dostaje wiersz z [a, c] i kolumne z [b, d], a wiersze
//    (tak samo kolumny) musza byc parami rozne.
// 2. Mamy wiec dwa razy to samo: n przedzialow, kazdemu przydzielic inna liczbe z 1..n.
// 3. Zachlannie: idziemy po liczbach x = 1..n i dajemy x temu przedzialowi, ktory juz sie zaczal
//    i konczy sie najwczesniej. Jesli takiego nie ma albo skonczyl sie przed x, odpowiedz to NIE.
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

// przydziela przedzialom [l, r] rozne liczby 1..n, pusty wektor gdy sie nie da
vector<int> przydziel(const vector<pair<int,int>> &p){
    int n = p.size();
    vector<vector<int>> start(n + 1);
    for(int i = 0; i < n; i++) start[p[i].first].pb(i);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> q;     // (koniec, numer)
    vector<int> wyn(n);
    for(int x = 1; x <= n; x++){
        for(int i : start[x]) q.push({p[i].second, i});
        if(q.empty() || q.top().first < x) return {};
        wyn[q.top().second] = x;
        q.pop();
    }
    return wyn;
}

void solve(){
    int n;
    cin >> n;
    vector<pair<int,int>> w(n), k(n);
    for(int i = 0; i < n; i++) cin >> w[i].first >> k[i].first >> w[i].second >> k[i].second;
    auto a = przydziel(w), b = przydziel(k);
    if(a.empty() || b.empty()){
        cout << "NIE" << endl;
        return;
    }
    for(int i = 0; i < n; i++) cout << a[i] << ' ' << b[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
