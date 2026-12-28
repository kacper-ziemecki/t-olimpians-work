// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy Bajtemon oprocz szukanego wystepuje k razy, a szukany m razy, 0<m<k.
// 2. Liczbe k poznajemy, liczac wystapienia dwoch pierwszych roznych Bajtemonow: wieksza z nich to k, bo najwyzej jeden
//    z nich jest szukany. Jesli w talii jest tylko jeden Bajtemon, to on jest odpowiedzia.
// 3. Numer dzielimy na 3 kawalki po 11 bitow i dla kazdej wartosci kawalka liczymy karty. Liczba ta nie dzieli sie
//    przez k tylko dla wartosci kawalka z szukanego numeru. Wystarcza male tablice i jedno przejrzenie talii.
#include<bits/stdc++.h>
#include "ckollib.h"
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

int cnt[3][2048];

void solve(){
    int a=0,b=0,ca=0,cb=0;  // dwa pierwsze rozne Bajtemony i ich liczby kart
    while(int x=karta()){
        if(!a) a=x;
        if(x==a) ca++;
        else{
            if(!b) b=x;
            cb+=x==b;
        }
        for(int i=0;i<3;i++) cnt[i][x>>(11*i)&2047]++;
    }
    int k=max(ca,cb),res=0;
    if(!b) res=a;
    else for(int i=0;i<3;i++) for(int v=0;v<2048;v++) if(cnt[i][v]%k) res|=v<<(11*i);
    odpowiedz(res);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
