// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trzymamy najlepszy ciag k projektow dla wczytanego prefiksu. Po nowym projekcie mamy k+1 liczb i jedna trzeba usunac.
// 2. Usuwamy pierwsza liczbe mniejsza od swojej nastepnej (a gdy takiej nie ma - ostatnia).
// 3. Ciag dzielimy na nierosnacy poczatek (stos) i reszte (kolejka cykliczna). Przesuwamy liczby z kolejki na stos,
//    dopoki szczyt stosu jest >= od poczatku kolejki; gdy jest mniejszy - zdejmujemy szczyt.
// 4. Kazda liczba raz wchodzi na stos i raz z niego schodzi, wiec razem O(n), a pamiec O(k).
#include<bits/stdc++.h>
#include "arc.h"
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

const int K=1000005;
int s[K],q[K];             // stos i kolejka cykliczna

void solve(){
    int k=inicjuj(),top=0,head=0,tail=0,x,n=0;
    while((x=wczytaj())){
        q[tail]=x;
        if(++tail==K) tail=0;
        if(++n<=k) continue;   // najpierw zbieramy k liczb
        while(head!=tail && (!top || s[top-1]>=q[head])){
            s[top++]=q[head];
            if(++head==K) head=0;
        }
        top--;                 // szczyt jest mniejszy od nastepnej liczby albo jest ostatni
    }
    for(int i=0;i<top;i++) wypisz(s[i]);
    while(head!=tail){
        wypisz(q[head]);
        if(++head==K) head=0;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
