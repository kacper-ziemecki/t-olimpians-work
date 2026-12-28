// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szpieg, ktorego nikt nie sledzi, nie moze isc na misje.
// 2. Jesli szpieg x zostaje, to oplaca sie wyslac tego, kogo x sledzi (a[x]).
// 3. Gdy ktos idzie na misje, przestaje pilnowac swojego celu. Jesli celu nie ma juz kto pilnowac, to cel zostaje. Symulujemy to kolejka.
// 4. Na koncu zostaja same nietkniete cykle. Z cyklu dlugosci d wysylamy co drugiego, czyli d / 2 szpiegow.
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

const int N = 1e6 + 5;
int a[N], st[N]; // st - ilu szpiegow moze jeszcze pilnowac danego
char stan[N];    // 0 - nieustalony, 1 - zostaje, 2 - idzie na misje

void solve(){
    int n, wyn = 0;
    cin >> n;
    for(int i = 1; i <= n; i++) cin >> a[i], st[a[i]]++;
    vector<int> q; // szpiedzy, ktorzy na pewno zostaja
    for(int i = 1; i <= n; i++) if(!st[i]) stan[i] = 1, q.pb(i);
    while(!q.empty()){
        int y = a[q.back()];
        q.pop_back();
        if(stan[y]) continue;
        stan[y] = 2;
        wyn++;
        int z = a[y];
        if(--st[z] == 0 && !stan[z]) stan[z] = 1, q.pb(z);
    }
    for(int i = 1; i <= n; i++) if(!stan[i]){
        int d = 0;
        for(int v = i; !stan[v]; v = a[v]) stan[v] = 1, d++;
        wyn += d / 2;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
