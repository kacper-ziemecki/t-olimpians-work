// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Koszt dla stolicy to suma (liczba osob * odleglosc od stolicy).
// 2. Przesuniecie festiwalu o d km dalej wzdluz linii: osoby z dalszej czesci linii (jest ich x) zyskuja d,
//    wszystkie pozostale traca d, wiec koszt zmienia sie o d * (W - 2x), gdzie W = liczba wszystkich osob.
// 3. Tak liczymy w czasie stalym koszt dla kazdej osady i wybieramy najmniejszy.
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
    int l;
    long long W, koszt = 0; // liczba wszystkich osob i koszt dla stolicy
    cin >> l >> W;
    vector<vector<pair<int, int>>> linia(l); // (odleglosc od poprzedniej osady, liczba osob)
    vector<long long> suma(l);               // liczba osob na linii
    for(int i = 0; i < l; i++){
        int k, odl = 0;
        cin >> k;
        linia[i].resize(k);
        for(auto &o : linia[i]){
            cin >> o.first >> o.second;
            odl += o.first;
            koszt += (long long)odl * o.second;
            suma[i] += o.second;
        }
        W += suma[i];
    }

    long long best = koszt;
    int bi = 0, bj = 0;
    for(int i = 0; i < l; i++){
        long long c = koszt, x = suma[i]; // x = osoby od aktualnej osady do konca linii
        for(int j = 0; j < (int)linia[i].size(); j++){
            c += linia[i][j].first * (W - 2 * x);
            x -= linia[i][j].second;
            if(c < best) best = c, bi = i + 1, bj = j + 1;
        }
    }
    cout << best << endl << bi << ' ' << bj << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
