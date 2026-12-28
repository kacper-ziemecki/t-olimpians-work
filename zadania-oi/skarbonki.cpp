// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Laczymy skarbonke i ze skarbonka, w ktorej lezy jej klucz. Kazda skarbonka ma dokladnie jeden klucz, wiec kazda spojna skladowa ma dokladnie jeden cykl.
// 2. W kazdej skladowej trzeba rozbic co najmniej jedna skarbonke i wystarczy dowolna z cyklu.
// 3. Wynik to liczba skladowych, ktora liczymy strukturami zbiorow rozlacznych (find & union).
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

int f[1000005];

int znajdz(int x){
    while(f[x] != x) x = f[x] = f[f[x]];
    return x;
}

void solve(){
    int n;
    cin >> n;
    iota(f, f + n + 1, 0);
    int wyn = n;
    for(int i = 1; i <= n; i++){
        int x;
        cin >> x;
        x = znajdz(x);
        int y = znajdz(i);
        if(x != y) f[x] = y, wyn--;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
