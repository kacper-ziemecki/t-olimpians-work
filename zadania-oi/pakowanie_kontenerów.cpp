// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy od najmniejszego rozmiaru. Kontenery rozmiaru s wypelniamy rzeczami rozmiaru s, najtanszymi.
// 2. W wiekszych kontenerach rzeczy rozmiaru s musza wystepowac parami, wiec laczymy je w pary w rzeczy rozmiaru s + 1.
// 3. Oplaca sie uzywac najtanszych, dlatego laczymy kolejne po posortowaniu. Nieparzysta, najdrozsza rzecz odpada.
// 4. Jesli dla jakiegos rozmiaru brakuje rzeczy, odpowiedzia jest NIE.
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
    const int M = 1001;
    int n, q;
    cin >> n;
    vector<vector<long long>> rzeczy(M + 1);
    for(int i = 0; i < n; i++){
        int r, v;
        cin >> r >> v;
        rzeczy[r].pb(v);
    }
    cin >> q;
    vector<int> kont(M + 1);
    while(q--){
        int r, ile;
        cin >> r >> ile;
        kont[r] += ile;
    }
    long long wyn = 0;
    for(int s = 0; s < M; s++){
        auto &t = rzeczy[s];
        if((int)t.size() < kont[s]){
            cout << "NIE" << endl;
            return;
        }
        sort(t.begin(), t.end());
        for(int i = 0; i < kont[s]; i++) wyn += t[i];
        // reszte laczymy w pary i podajemy do wiekszego rozmiaru
        for(int i = kont[s]; i + 1 < (int)t.size(); i += 2) rzeczy[s + 1].pb(t[i] + t[i + 1]);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
