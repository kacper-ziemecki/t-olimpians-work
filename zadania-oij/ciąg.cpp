// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciąg (cia) - II OIG, etap III

    Obserwacje:
    1. To ciąg Golomba: a_1 = 1, a_2 = a_3 = 2, a_4 = a_5 = 3, ...; liczba k występuje a_k razy.
    2. Szukamy najmniejszego k z a_1 + ... + a_k >= n (wtedy a_n = k). Indeksy j grupujemy
       według wartości v = a_j: indeksów z a_j = v jest a_v i każdy "zajmuje" v pozycji.
       Wartości v grupujemy z kolei według u = a_v: wartości z a_v = u tworzą przedział
       [L, R] długości a_u i łącznie zajmują u * (L + ... + R) pozycji przy u * a_u indeksach.
    3. Idziemy więc po u (dla n = 10^18 tylko ok. 26 000 kroków) i przeskakujemy całe grupy;
       w grupie, w której przekraczamy n, przechodzimy po v (co najwyżej a_u kroków), a na
       końcu k = J + ceil((n - P) / v), gdzie J - liczba pominiętych indeksów, P - pozycji.
    4. Potrzebne a_u dla małych u liczymy wzorem a_i = 1 + a_{i - a_{a_{i-1}}}.
    Złożoność: O(n^(0.236)) kroków (ok. 26 000 dla n = 10^18).
*/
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
    long long n;
    cin >> n;
    const int G = 100000;
    vector<long long> g(G + 1); // początkowe wyrazy ciągu
    g[1] = 1; g[2] = 2;
    for(int i = 3; i <= G; i++) g[i] = 1 + g[i - g[g[i - 1]]];
    long long P = 0, J = 0, L = 1; // P - zajęte pozycje, J - pominięte indeksy, L - pierwsze v grupy
    for(long long u = 1; ; u++){
        long long cnt = g[u], R = L + cnt - 1;     // wartości v z [L, R] mają a_v = u
        long long dP = u * ((L + R) * cnt / 2), dJ = u * cnt;
        if(P + dP < n){ // cała grupa przed pozycją n
            P += dP; J += dJ; L = R + 1;
            continue;
        }
        for(long long v = L; v <= R; v++){
            if(P + v * u >= n){ // indeksy J+1 .. J+u mają wartość v
                cout << J + (n - P + v - 1) / v << endl;
                return;
            }
            P += v * u; J += u;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
