// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kwadrat magiczny (kwa) - IV OIG, etap III

    Obserwacje:
    1. W każdym wierszu i brakuje jednego pola, więc przy sumie magicznej S brakująca
       liczba to x_i = S - r_i (r_i - suma znanych pól wiersza). Kolumny zgadzają się
       automatycznie (dane są poprawne).
    2. Przekątna z polami brakującymi z wierszy M i sumą znanych pól D daje równanie
       D + sum(S - r_i) = S, czyli S * (|M| - 1) = sum r_i - D. Gdy |M| != 1, wyznacza ono S
       (dla |M| = 0 po prostu S = D).
    3. Jeśli obie przekątne mają po jednym brakującym polu, S jest dowolne - bierzemy
       S = max(znane) + max(r_i) + 1, wtedy wszystkie x_i są dodatnie, większe od znanych
       liczb i różne (r_i muszą być wtedy różne, skoro rozwiązanie istnieje).
    4. Limit 32 MB przy n = 1000: tablicę trzymamy w int (liczby <= 10^9), a wynik
       wypisujemy od razu, bez budowania napisu.
    Złożoność: O(n^2).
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
    int n;
    cin >> n;
    vector<int> a(n * n);
    vector<long long> r(n, 0);
    vector<int> brak(n, 0);
    long long maks = 0;
    for(int i = 0; i < n; i++)
        for(int j = 0; j < n; j++){
            int &x = a[i * n + j];
            cin >> x;
            r[i] += x;
            maks = max(maks, (long long)x);
            if(x == 0) brak[i] = j;
        }
    long long S = -1;
    for(int p = 0; p < 2 && S < 0; p++){ // p = 0: przekątna główna, p = 1: druga przekątna
        long long D = 0, sumR = 0;
        int ile = 0;
        for(int i = 0; i < n; i++){
            int j = (p == 0 ? i : n - 1 - i);
            if(brak[i] == j){ ile++; sumR += r[i]; }
            else D += a[i * n + j];
        }
        if(ile != 1) S = (sumR - D) / (ile - 1);
    }
    if(S < 0) S = maks + *max_element(r.begin(), r.end()) + 1; // S dowolne
    for(int i = 0; i < n; i++)
        for(int j = 0; j < n; j++){
            if(j == brak[i]) cout << S - r[i];
            else cout << a[i * n + j];
            cout << (j + 1 < n ? ' ' : '\n');
        }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
