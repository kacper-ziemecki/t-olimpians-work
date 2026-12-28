// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ustawienie poprawne istnieje, wiec kazdy wzrost wystepuje najwyzej 2 razy.
// 2. Dla kazdej pary na tej samej pozycji wybieramy: zamienic (1) czy nie (0). Ten sam wzrost na pozycjach i, j daje warunek: w tym samym szeregu - dokladnie jedna z par trzeba zamienic, w roznych - obie albo zadna.
// 3. W spojnej skladowej wybor dla jednej pozycji wyznacza wszystkie. Sa dwie mozliwosci i bierzemy tansza, czyli min(liczba zer, liczba jedynek).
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

int n, t[2][50005], zam[50005];
vector<pair<int, int>> gdzie[100005]; // miejsca (szereg, pozycja) danego wzrostu

void solve(){
    cin >> n;
    for(int s = 0; s < 2; s++)
        for(int i = 0; i < n; i++) cin >> t[s][i], gdzie[t[s][i]].pb({s, i});
    fill(zam, zam + n, -1);
    int wyn = 0;
    for(int p = 0; p < n; p++) if(zam[p] < 0){
        vector<int> q{p};
        int ile[2] = {0, 0};
        zam[p] = 0;
        for(int k = 0; k < (int)q.size(); k++){
            int i = q[k];
            ile[zam[i]]++;
            for(int s = 0; s < 2; s++)
                for(auto [z, j] : gdzie[t[s][i]]) if(zam[j] < 0) zam[j] = zam[i] ^ (s == z), q.pb(j);
        }
        wyn += min(ile[0], ile[1]);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
