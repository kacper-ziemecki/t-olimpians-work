// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Suma wspolczynnikow jest stala, wiec liczy sie tylko suma wzrostow miedzy sasiednimi warstwami.
// 2. Najlepiej ustawic warstwy na przemian: mala, duza, mala, duza. Wzrosty daja wtedy sume wiekszej polowy minus sume mniejszej polowy.
// 3. Lepiej sie nie da: wzrostow (po polaczeniu kolejnych w jeden) jest najwyzej n/2 i kazdy zuzywa dwie rozne warstwy. Przy nieparzystym n srodkowa warstwa nic nie daje.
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
    int n;
    cin >> n;
    vector<int> a(n);
    for(int &x : a) cin >> x;
    sort(a.begin(), a.end());
    long long wynik = accumulate(a.begin(), a.end(), 0LL);
    for(int i = 0; i < n / 2; i++) wynik += a[n - 1 - i] - a[i];
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
