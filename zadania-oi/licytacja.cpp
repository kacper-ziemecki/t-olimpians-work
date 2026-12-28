// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stawka zawsze ma postac 2^a*3^b i jest mniejsza od n, wiec roznych stawek jest bardzo malo.
// 2. Stan gry to (stos, a, b). Gdy stos+stawka>=n, gracz na ruchu musi spasowac i przegrywa.
// 3. W pozostalych stanach gracz wygrywa, jesli ktorys ruch (pas, podwojenie, potrojenie) daje stan przegrany
//    dla przeciwnika.
// 4. Liczymy stany od najwiekszego stosu i najwiekszej stawki, a potem w kazdym ruchu wybieramy krok
//    do stanu przegranego.
#include<bits/stdc++.h>
#include "cliclib.h"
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

int n,stake[17][12];
bool win[30005][17][12];  // czy gracz na ruchu wygrywa

// ruch wygrywajacy (1 - pas, 2 - podwojenie, 3 - potrojenie) albo 0
int best(int p,int a,int b){
    int s=stake[a][b];
    if(p+s>=n) return 0;
    if(!win[p+s][0][0]) return 1;
    if(!win[p][a+1][b]) return 2;
    if(!win[p][a][b+1]) return 3;
    return 0;
}

void solve(){
    n=inicjuj();
    for(int a=0;a<17;a++) for(int b=0;b<12;b++)
        stake[a][b]=b ? min(stake[a][b-1]*3,1000000) : 1<<a;
    for(int p=n-1;p>=0;p--) for(int a=15;a>=0;a--) for(int b=10;b>=0;b--) win[p][a][b]=best(p,a,b);
    int p=0,a=0,b=0;
    auto move=[&](int x){
        if(x==1) p+=stake[a][b], a=b=0;
        else (x==2 ? a : b)++;
    };
    // biblioteka sama konczy program po zakonczeniu gry
    while(p<n){
        int x=max(1,best(p,a,b));
        alojzy(x);
        move(x);
        move(bajtazar());
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
